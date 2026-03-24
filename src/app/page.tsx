import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, Search, Award, FileText, Bell, CheckCircle } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="border-b border-border/40 backdrop-blur-sm sticky top-0 z-50 bg-background/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg">
            <GraduationCap className="w-6 h-6 text-primary" />
            <span>GradMate</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="transition-all duration-150">Sign in</Button>
            </Link>
            <Link href="/signup">
              <Button size="sm" className="transition-all duration-150">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-24 pb-20 px-4 text-center">
        <Badge variant="secondary" className="mb-6 text-sm">
          AI-Powered Graduate School Research
        </Badge>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight max-w-3xl mx-auto leading-tight">
          Find your perfect{" "}
          <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            graduate program
          </span>
        </h1>
        <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          GradMate automates graduate school research, matches you with scholarships you qualify for,
          and generates personalized application materials — all powered by AI.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/signup">
            <Button size="lg" className="transition-all duration-150 w-full sm:w-auto px-8">
              Start for free
            </Button>
          </Link>
          <Link href="/programs">
            <Button size="lg" variant="outline" className="transition-all duration-150 w-full sm:w-auto px-8">
              Browse Programs
            </Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold">Everything you need to get into grad school</h2>
            <p className="mt-4 text-muted-foreground text-lg">
              From program discovery to application submission — we've got you covered.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: <Search className="w-6 h-6" />,
                title: "Program Discovery",
                description:
                  "Search thousands of graduate programs by field, country, tuition range, and ranking. Filter by your eligibility requirements.",
              },
              {
                icon: <Award className="w-6 h-6" />,
                title: "Scholarship Matching",
                description:
                  "Get matched with scholarships you actually qualify for — based on your GPA, citizenship, and field of study.",
              },
              {
                icon: <FileText className="w-6 h-6" />,
                title: "AI Application Materials",
                description:
                  "Generate personalized Statement of Purpose drafts and CV templates with AI assistance. Edit and make them your own.",
              },
              {
                icon: <Bell className="w-6 h-6" />,
                title: "Deadline Reminders",
                description:
                  "Never miss an application deadline. Get email reminders at 30, 14, 7, and 1 day before each deadline.",
              },
              {
                icon: <CheckCircle className="w-6 h-6" />,
                title: "Application Dashboard",
                description:
                  "Track your applications, manage deadlines, and monitor your progress in one organized dashboard.",
              },
              {
                icon: <GraduationCap className="w-6 h-6" />,
                title: "Personalized Profile",
                description:
                  "Set your GPA, test scores, and preferences once. We'll match everything to your unique academic profile.",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="p-6 rounded-xl border border-border/50 bg-card/50 hover:border-primary/30 transition-all duration-150"
              >
                <div className="text-primary mb-4">{feature.icon}</div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 px-4 border-y border-border/40">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            {[
              { value: "10,000+", label: "Graduate Programs" },
              { value: "500+", label: "Scholarships" },
              { value: "50+", label: "Countries" },
              { value: "AI-Powered", label: "Application Help" },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-3xl font-bold text-primary">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4 text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to find your dream program?</h2>
        <p className="text-muted-foreground mb-8 text-lg max-w-lg mx-auto">
          Join thousands of students using GradMate to simplify their graduate school journey.
        </p>
        <Link href="/signup">
          <Button size="lg" className="transition-all duration-150 px-10">
            Create Free Account
          </Button>
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 py-8 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <GraduationCap className="w-4 h-4" />
            <span>GradMate © 2026</span>
          </div>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <Link href="/programs" className="hover:text-foreground transition-colors">Programs</Link>
            <Link href="/scholarships" className="hover:text-foreground transition-colors">Scholarships</Link>
            <Link href="/login" className="hover:text-foreground transition-colors">Sign in</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
