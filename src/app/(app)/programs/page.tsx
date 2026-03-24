"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { db } from "@/lib/firebase/client";
import { doc, getDoc, updateDoc, arrayUnion } from "firebase/firestore";
import { Program } from "@/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search,
  BookOpen,
  Globe,
  DollarSign,
  GraduationCap,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Calendar,
  Star,
} from "lucide-react";
import { toast } from "sonner";

const FIELDS = ["All Fields", "Computer Science", "Data Science", "Artificial Intelligence", "Machine Learning", "Biomedical Engineering", "Environmental Science", "Public Health", "Business Administration", "Finance", "Electrical Engineering"];
const COUNTRIES = ["All Countries", "United States", "United Kingdom", "Germany", "Switzerland", "Australia", "Canada", "France", "Netherlands"];
const DEGREE_TYPES = ["All Types", "Masters", "PhD", "MBA", "Certificate"];

export default function ProgramsPage() {
  const { user } = useAuth();
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [field, setField] = useState("All Fields");
  const [country, setCountry] = useState("All Countries");
  const [degreeType, setDegreeType] = useState("All Types");
  const [maxTuition, setMaxTuition] = useState("0");

  const fetchPrograms = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (field !== "All Fields") params.set("field", field);
      if (country !== "All Countries") params.set("country", country);
      if (degreeType !== "All Types") params.set("degreeType", degreeType);
      if (maxTuition !== "0") params.set("maxTuition", maxTuition);

      const res = await fetch(`/api/programs?${params.toString()}`);
      const data = await res.json();
      setPrograms(data.programs || []);
    } catch {
      toast.error("Failed to load programs");
    } finally {
      setLoading(false);
    }
  }, [search, field, country, degreeType, maxTuition]);

  useEffect(() => {
    fetchPrograms();
  }, [fetchPrograms]);

  useEffect(() => {
    if (!user) return;
    getDoc(doc(db, "users", user.uid)).then((snap) => {
      if (snap.exists()) setSavedIds(snap.data().savedPrograms || []);
    });
  }, [user]);

  async function saveProgram(program: Program) {
    if (!user) { toast.error("Please sign in"); return; }
    try {
      const userRef = doc(db, "users", user.uid);

      if (savedIds.includes(program.id)) {
        const userData = (await getDoc(userRef)).data();
        const updated = (userData?.savedPrograms || []).filter((id: string) => id !== program.id);
        await updateDoc(userRef, { savedPrograms: updated });
        setSavedIds(updated);
        toast.success("Removed from saved programs");
      } else {
        await updateDoc(userRef, {
          savedPrograms: arrayUnion(program.id),
          applicationTimeline: arrayUnion({
            programId: program.id,
            programName: program.name,
            university: program.university,
            deadline: program.deadline,
            status: "not_started",
            reminders: true,
          }),
        });
        setSavedIds((prev) => [...prev, program.id]);
        toast.success("Saved to dashboard");
      }
    } catch {
      toast.error("Failed to save program");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-primary" />
          Program Discovery
        </h1>
        <p className="text-muted-foreground mt-1">Find graduate programs matching your profile</p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search programs, universities..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 transition-all duration-150"
          />
        </div>
        <Select value={field} onValueChange={(v) => setField(v ?? "All Fields")}>
          <SelectTrigger className="transition-all duration-150">
            <SelectValue placeholder="Field" />
          </SelectTrigger>
          <SelectContent>
            {FIELDS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={country} onValueChange={(v) => setCountry(v ?? "All Countries")}>
          <SelectTrigger className="transition-all duration-150">
            <SelectValue placeholder="Country" />
          </SelectTrigger>
          <SelectContent>
            {COUNTRIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={degreeType} onValueChange={(v) => setDegreeType(v ?? "All Types")}>
          <SelectTrigger className="transition-all duration-150">
            <SelectValue placeholder="Degree Type" />
          </SelectTrigger>
          <SelectContent>
            {DEGREE_TYPES.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-64" />)}
        </div>
      ) : programs.length === 0 ? (
        <div className="text-center py-16">
          <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground text-lg">No programs found</p>
          <p className="text-sm text-muted-foreground mt-1">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {programs.map((program) => {
            const saved = savedIds.includes(program.id);
            return (
              <Card key={program.id} className="border-border/50 hover:border-primary/30 transition-all duration-150 flex flex-col">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <CardTitle className="text-sm font-semibold leading-tight line-clamp-2">{program.name}</CardTitle>
                      <p className="text-xs text-muted-foreground mt-1">{program.university}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="shrink-0 h-8 w-8 p-0 transition-all duration-150"
                      onClick={() => saveProgram(program)}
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
                    <Badge variant="secondary" className="text-xs">{program.field}</Badge>
                    {program.degreeType && <Badge variant="outline" className="text-xs">{program.degreeType}</Badge>}
                  </div>

                  <div className="space-y-1.5 text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Globe className="w-3.5 h-3.5 shrink-0" />
                      <span>{program.country}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-3.5 h-3.5 shrink-0" />
                      <span>{program.tuition === 0 ? "Free / Fully Funded" : `$${program.tuition.toLocaleString()}/yr`}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                      <span>Min GPA: {program.requirements.minGPA}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      <span>Deadline: {new Date(program.deadline).toLocaleDateString()}</span>
                    </div>
                    {program.ranking && (
                      <div className="flex items-center gap-2">
                        <Star className="w-3.5 h-3.5 shrink-0" />
                        <span>Ranked #{program.ranking}</span>
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">{program.description}</p>

                  <a
                    href={program.applicationUrl}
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
