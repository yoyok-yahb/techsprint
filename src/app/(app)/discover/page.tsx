
'use client';

import { DiscoverCardStack } from '@/components/discover-card-stack';
import { getCurrentUser, getMatches, users as allUsers, getTeamOpenings, User } from '@/lib/data';
import { useIsClient } from '@/hooks/use-is-client';
import { useEffect, useState, useCallback } from 'react';
import { findPotentialTeammates } from '@/ai/flows/swipe-based-teammate-discovery';
import { Icons } from '@/components/icons';
import { useToast } from '@/hooks/use-toast';

export default function DiscoverPage() {
  const isClient = useIsClient();
  const [rankedUsers, setRankedUsers] = useState<User[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const rankUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const currentUser = getCurrentUser();
      const currentMatches = getMatches();
      const matchedUserIds = new Set(
        currentMatches.flatMap(m => [m.userId1, m.userId2])
      );

      const potentialTeammates = allUsers.filter(
        (user) => user.id !== currentUser.id && !matchedUserIds.has(user.id)
      );
      
      if (potentialTeammates.length === 0) {
        setRankedUsers([]);
        setIsLoading(false);
        return;
      }
      
      const userOpenings = getTeamOpenings().filter(o => o.authorId === currentUser.id);
      const latestOpening = userOpenings.length > 0 ? userOpenings[0] : undefined;


      const rankedResult = await findPotentialTeammates({
        userProfile: JSON.stringify(currentUser),
        potentialTeammates: JSON.stringify(potentialTeammates),
        teamOpening: latestOpening ? JSON.stringify(latestOpening) : undefined,
      });

      const userMap = new Map(allUsers.map(u => [u.id, u]));
      const sortedUsers = rankedResult.map(r => userMap.get(r.userId)).filter((u): u is User => !!u);
      
      setRankedUsers(sortedUsers);
    } catch (error) {
      // Fallback to default order without showing a toast
      const currentUser = getCurrentUser();
      const currentMatches = getMatches();
      const matchedUserIds = new Set(
        currentMatches.flatMap(m => [m.userId1, m.userId2])
      );
       const potentialTeammates = allUsers.filter(
        (user) => user.id !== currentUser.id && !matchedUserIds.has(user.id)
      );
      setRankedUsers(potentialTeammates);
    } finally {
      setIsLoading(false);
    }
  }, [toast]);


  useEffect(() => {
    if (!isClient) {
      return;
    }
    rankUsers();
  }, [isClient, rankUsers]);

  if (!isClient || isLoading || !rankedUsers) {
    return (
        <div className="flex h-full w-full flex-col items-center justify-center p-4 md:p-6 text-center">
             <Icons.logo className="h-12 w-12 text-primary animate-pulse" />
            <p className="mt-4 text-lg font-semibold">Finding Teammates For You...</p>
            <p className="text-sm text-muted-foreground">The AI is analyzing profiles to find your best matches.</p>
        </div>
    )
  }

  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-4 md:p-6 relative overflow-hidden">
       <div className="absolute inset-0 -z-10 h-full w-full bg-background">
        <div className="absolute bottom-0 left-0 right-0 top-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)]"></div>
        <div className="absolute inset-0 -z-20 bg-gradient-to-br from-primary/10 via-background to-background animate-gradient-xy" />
       </div>
      <DiscoverCardStack users={rankedUsers} onReset={rankUsers} />
    </div>
  );
}

