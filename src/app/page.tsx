import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Award, Trophy, Rocket } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center text-center space-y-12">
      <section className="mt-16 space-y-4">
        <h1 className="text-5xl md:text-7xl font-bold font-headline tracking-tighter bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
          Welcome to TonRally
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
          The ultimate platform for rewarding community engagement. Compete, earn points, and receive real TON cryptocurrency rewards.
        </p>
        <div className="flex justify-center gap-4 pt-4">
          <Button asChild size="lg">
            <Link href="/leaderboard">View Leaderboard</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/profile">Get Started</Link>
          </Button>
        </div>
      </section>

      <section className="w-full max-w-5xl mx-auto">
         <Image
            src="https://picsum.photos/1200/500"
            alt="TonRally Platform Showcase"
            width={1200}
            height={500}
            className="rounded-xl shadow-2xl object-cover"
            data-ai-hint="futuristic crypto dashboard"
          />
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl text-left">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <Trophy className="w-8 h-8 text-primary" />
              <CardTitle>Compete & Win</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Participate in activities, climb the global leaderboard, and showcase your rank.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
             <div className="flex items-center gap-4">
               <Award className="w-8 h-8 text-primary" />
              <CardTitle>Earn Real TON</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Top performers and active users are rewarded with TON payouts directly to their wallets.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
             <div className="flex items-center gap-4">
               <Rocket className="w-8 h-8 text-primary" />
              <CardTitle>Seamless Integration</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Easily connect your TON wallet with TON Connect and manage your rewards hassle-free.
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
