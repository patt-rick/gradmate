"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { db } from "@/lib/firebase/client";
import { doc, getDoc, updateDoc, arrayUnion } from "firebase/firestore";
import { Scholarship, UserData } from "@/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Award,
  Search,
  Globe,
  DollarSign,
  Calendar,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  CheckCircle,
  Filter,
} from "lucide-react";
import { toast } from "sonner";

const COUNTRIES = ["All Countries", "United States", "United Kingdom", "Germany", "Switzerland", "Australia", "European Union"];

export default function ScholarshipsPage() {
  const { user } = useAuth();
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [userProfile, setUserProfile] = useState<UserData | null>(null);
  const [search, setSearch] = useState("");
  const [country, setCountry] = useState("All Countries");
  const [matchProfile, setMatchProfile] = useState(false);

  useEffect(() => {
    if (!user) return;
    getDoc(doc(db, "users", user.uid)).then((snap) => {
      if (snap.exists()) {
        const data = snap.data() as UserData;
        setUserProfile(data);
        setSavedIds(data.savedScholarships || []);
      }
    });
  }, [user]);

  const fetchScholarships = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (country !== "All Countries") params.set("country", country);
      if (matchProfile && userProfile?.profile) {
        params.set("matchProfile", JSON.stringify(userProfile.profile));
      }

      const res = await fetch(`/api/scholarships?${params.toString()}`);
      const data = await res.json();
      setScholarships(data.scholarships || []);
    } catch {
      toast.error("Failed to load scholarships");
    } finally {
      setLoading(false);
    }
  }, [search, country, matchProfile, userProfile]);

  useEffect(() => {
    fetchScholarships();
  }, [fetchScholarships]);

  async function saveScholarship(scholarship: Scholarship) {
    if (!user) { toast.error("Please sign in"); return; }
    try {
      const userRef = doc(db, "users", user.uid);
      if (savedIds.includes(scholarship.id)) {
        const userData = (await getDoc(userRef)).data();
        const updated = (userData?.savedScholarships || []).filter((id: string) => id !== scholarship.id);
        await updateDoc(userRef, { savedScholarships: updated });
        setSavedIds(updated);
        toast.success("Removed from saved");
      } else {
        await updateDoc(userRef, { savedScholarships: arrayUnion(scholarship.id) });
        setSavedIds((prev) => [...prev, scholarship.id]);
        toast.success("Scholarship saved");
      }
    } catch {
      toast.error("Failed to save");
    }
  }

  const hasProfile = !!userProfile?.profile;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Award className="w-6 h-6 text-primary" />
          Scholarship Finder
        </h1>
        <p className="text-muted-foreground mt-1">Discover scholarships matched to your profile</p>
      </div>

      {!hasProfile && (
        <Alert>
          <AlertDescription className="text-sm">
            Complete your{" "}
            <a href="/profile" className="text-primary hover:underline font-medium">profile</a>{" "}
            to enable personalized scholarship matching.
          </AlertDescription>
        </Alert>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search scholarships..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 transition-all duration-150"
          />
        </div>
        <Select value={country} onValueChange={(v) => setCountry(v ?? "All Countries")}>
          <SelectTrigger className="w-full sm:w-48 transition-all duration-150">
            <SelectValue placeholder="Country" />
          </SelectTrigger>
          <SelectContent>
            {COUNTRIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button
          variant={matchProfile ? "default" : "outline"}
          onClick={() => setMatchProfile(!matchProfile)}
          disabled={!hasProfile}
          className="transition-all duration-150 flex items-center gap-2"
        >
          <Filter className="w-4 h-4" />
          {matchProfile ? "Profile Match ON" : "Match My Profile"}
        </Button>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-64" />)}
        </div>
      ) : scholarships.length === 0 ? (
        <div className="text-center py-16">
          <Award className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground text-lg">No scholarships found</p>
          <p className="text-sm text-muted-foreground mt-1">
            {matchProfile ? "No matches for your profile — try disabling profile matching" : "Try adjusting your filters"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {scholarships.map((scholarship) => {
            const saved = savedIds.includes(scholarship.id);
            return (
              <Card key={scholarship.id} className="border-border/50 hover:border-primary/30 transition-all duration-150 flex flex-col">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <CardTitle className="text-sm font-semibold leading-tight line-clamp-2">{scholarship.name}</CardTitle>
                      <p className="text-xs text-muted-foreground mt-1">{scholarship.fundingBody}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="shrink-0 h-8 w-8 p-0 transition-all duration-150"
                      onClick={() => saveScholarship(scholarship)}
                    >
                      {saved ? (
                        <BookmarkCheck className="w-4 h-4 text-primary" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary" className="text-xs">{scholarship.coverage}</Badge>
                    <Badge variant="outline" className="text-xs">{scholarship.country}</Badge>
                  </div>

                  <div className="space-y-1.5 text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-3.5 h-3.5 shrink-0" />
                      <span className="font-medium text-foreground">${scholarship.amount.toLocaleString()}/yr</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Globe className="w-3.5 h-3.5 shrink-0" />
                      <span>{scholarship.country}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      <span>Deadline: {new Date(scholarship.deadline).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>Min GPA: {scholarship.eligibility.minGPA}</span>
                    </div>
                  </div>

                  {scholarship.eligibility.citizenship.length > 0 && (
                    <div className="text-xs">
                      <span className="text-muted-foreground">Open to: </span>
                      <span className="text-xs">{scholarship.eligibility.citizenship.slice(0, 3).join(", ")}{scholarship.eligibility.citizenship.length > 3 ? "..." : ""}</span>
                    </div>
                  )}

                  <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">{scholarship.description}</p>

                  <a
                    href={scholarship.applicationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                  >
                    Apply Now <ExternalLink className="w-3 h-3" />
                  </a>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
