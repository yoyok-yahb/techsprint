
import type { User } from '@/lib/data';
import Image from 'next/image';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import Link from 'next/link';
import { RatingStars } from './rating-stars';
import { Github, Linkedin, Twitter } from 'lucide-react';
import { cn } from '@/lib/utils';

export function DiscoverCard({ user, isTopCard }: { user: User; isTopCard: boolean }) {
  return (
    <Card className="h-full w-full overflow-hidden flex flex-col shadow-xl transition-all duration-300 group hover:scale-[1.02] hover:shadow-2xl relative">
        {/* This Link is a pseudo-element covering the card to make it clickable, but sits behind the social links */}
        <Link href={`/profile/${user.id}`} className="absolute inset-0 z-10" aria-label={`View profile for ${user.name}`} />
        
        <div className="relative h-full w-full">
            <Image
            src={user.image.imageUrl}
            alt={user.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            priority={isTopCard}
            data-ai-hint={user.image.imageHint}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
            
            {/* Social links now have a higher z-index so they are clickable on top of the main Link */}
            <div className="absolute top-4 right-4 flex items-center gap-3 z-20">
                {user.socialLinks.github && (
                    <a href={user.socialLinks.github} target="_blank" rel="noopener noreferrer" className="text-white/70 hover:text-white transition-colors">
                        <Github className="h-5 w-5" />
                    </a>
                )}
                {user.socialLinks.linkedin && (
                    <a href={user.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-white/70 hover:text-white transition-colors">
                        <Linkedin className="h-5 w-5" />
                    </a>
                )}
                {user.socialLinks.twitter && (
                    <a href={user.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="text-white/70 hover:text-white transition-colors">
                        <Twitter className="h-5 w-5" />
                    </a>
                )}
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-4 text-white z-10 pointer-events-none">
                 <h2 className="text-3xl font-bold">{user.name}, {user.age}</h2>
                 <RatingStars rating={user.rating.average} count={user.rating.count} showText={true} className="text-white mt-1" />
                 <p className="text-white/80 text-sm mt-2 mb-4 line-clamp-2">{user.bio}</p>
                 <div className="flex flex-wrap gap-2">
                    {user.skills.slice(0, 4).map((skill) => (
                        <Badge key={skill} variant="secondary" className="bg-white/20 text-white border-white/30 backdrop-blur-sm">{skill}</Badge>
                    ))}
                    {user.skills.length > 4 && <Badge variant="outline" className="bg-white/20 text-white border-white/30 backdrop-blur-sm">+{user.skills.length - 4} more</Badge>}
                </div>
            </div>
        </div>
    </Card>
  );
}
