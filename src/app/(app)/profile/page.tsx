"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { db } from "@/lib/firebase/client";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { UserProfile, UserData } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { User, GraduationCap, BookOpen, Loader2, Download, Trash2 } from "lucide-react";
import { toast } from "sonner";

const FIELDS_OF_STUDY = [
  "Computer Science", "Data Science", "Artificial Intelligence", "Machine Learning",
  "Electrical Engineering", "Mechanical Engineering", "Biomedical Engineering",
  "Environmental Science", "Public Health", "Business Administration",
  "Finance", "Economics", "Mathematics", "Physics", "Chemistry", "Biology",
];

const COUNTRIES = [
  "United States", "United Kingdom", "Canada", "Australia", "Germany",
  "France", "Netherlands", "Switzerland", "Sweden", "Japan", "China",
  "India", "Brazil", "South Africa", "Nigeria", "Kenya", "Other",
];

export default function ProfilePage() {
  const { user, getToken } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<UserProfile>({
    gpa: 0,
    testScores: {},
    citizenship: "",
    fieldOfStudy: "",
    budget: 0,
    preferences: {
      countries: [],
      programTypes: [],
      financialNeed: false,
    },
  });
  const [preferredCountries, setPreferredCountries] = useState<string>("");

  useEffect(() => {
    if (!user) return;
    getDoc(doc(db, "users", user.uid)).then((snap) => {
      if (snap.exists()) {
        const data = snap.data() as UserData;
        if (data.profile) {
          setProfile(data.profile);
          setPreferredCountries(data.profile.preferences?.countries?.join(", ") || "");
        }
      }
      setLoading(false);
    });
  }, [user]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      const updatedProfile = {
        ...profile,
        preferences: {
          ...profile.preferences,
          countries: preferredCountries
            .split(",")
            .map((c) => c.trim())
            .filter(Boolean),
        },
      };
      await setDoc(
        doc(db, "users", user.uid),
        { profile: updatedProfile, updatedAt: new Date().toISOString() },
        { merge: true }
      );
      setProfile(updatedProfile);
      toast.success("Profile saved successfully");
    } catch {
      toast.error("Failed to save profile");
    } finally {
      setSaving(false);
    }
  }

  async function handleExportData() {
    try {
      const token = await getToken();
      const res = await fetch("/api/user/export", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "gradmate-data.json";
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Data exported");
    } catch {
      toast.error("Failed to export data");
    }
  }

  if (loading) {
    return (
      <div className="max-w-2xl space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <User className="w-6 h-6 text-primary" />
          Profile Setup
        </h1>
        <p className="text-muted-foreground mt-1">
          Set your academic profile to get personalized program and scholarship matches
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Academic Background */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <GraduationCap className="w-4 h-4" />
              Academic Background
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="gpa">GPA (0-4.0)</Label>
                <Input
                  id="gpa"
                  type="number"
                  step="0.01"
                  min="0"
                  max="4"
                  value={profile.gpa || ""}
                  onChange={(e) => setProfile({ ...profile, gpa: parseFloat(e.target.value) || 0 })}
                  placeholder="3.5"
                  className="transition-all duration-150"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="field">Field of Study</Label>
                <Input
                  id="field"
                  list="fields-list"
                  value={profile.fieldOfStudy}
                  onChange={(e) => setProfile({ ...profile, fieldOfStudy: e.target.value })}
                  placeholder="Computer Science"
                  className="transition-all duration-150"
                />
                <datalist id="fields-list">
                  {FIELDS_OF_STUDY.map((f) => <option key={f} value={f} />)}
                </datalist>
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <Label className="text-sm font-medium">Test Scores (leave blank if not taken)</Label>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="gre" className="text-xs text-muted-foreground">GRE Total</Label>
                  <Input
                    id="gre"
                    type="number"
                    min="260"
                    max="340"
                    value={profile.testScores?.gre || ""}
                    onChange={(e) => setProfile({
                      ...profile,
                      testScores: { ...profile.testScores, gre: parseInt(e.target.value) || undefined }
                    })}
                    placeholder="320"
                    className="transition-all duration-150"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gmat" className="text-xs text-muted-foreground">GMAT</Label>
                  <Input
                    id="gmat"
                    type="number"
                    min="200"
                    max="800"
                    value={profile.testScores?.gmat || ""}
                    onChange={(e) => setProfile({
                      ...profile,
                      testScores: { ...profile.testScores, gmat: parseInt(e.target.value) || undefined }
                    })}
                    placeholder="700"
                    className="transition-all duration-150"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="toefl" className="text-xs text-muted-foreground">TOEFL iBT</Label>
                  <Input
                    id="toefl"
                    type="number"
                    min="0"
                    max="120"
                    value={profile.testScores?.toefl || ""}
                    onChange={(e) => setProfile({
                      ...profile,
                      testScores: { ...profile.testScores, toefl: parseInt(e.target.value) || undefined }
                    })}
                    placeholder="105"
                    className="transition-all duration-150"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ielts" className="text-xs text-muted-foreground">IELTS Band</Label>
                  <Input
                    id="ielts"
                    type="number"
                    step="0.5"
                    min="0"
                    max="9"
                    value={profile.testScores?.ielts || ""}
                    onChange={(e) => setProfile({
                      ...profile,
                      testScores: { ...profile.testScores, ielts: parseFloat(e.target.value) || undefined }
                    })}
                    placeholder="7.5"
                    className="transition-all duration-150"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Preferences */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Preferences
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="citizenship">Citizenship / Nationality</Label>
              <Input
                id="citizenship"
                list="countries-list"
                value={profile.citizenship}
                onChange={(e) => setProfile({ ...profile, citizenship: e.target.value })}
                placeholder="United States"
                className="transition-all duration-150"
              />
              <datalist id="countries-list">
                {COUNTRIES.map((c) => <option key={c} value={c} />)}
              </datalist>
            </div>

            <div className="space-y-2">
              <Label htmlFor="budget">Annual Tuition Budget (USD, 0 = any)</Label>
              <Input
                id="budget"
                type="number"
                min="0"
                value={profile.budget || ""}
                onChange={(e) => setProfile({ ...profile, budget: parseInt(e.target.value) || 0 })}
                placeholder="50000"
                className="transition-all duration-150"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="preferred-countries">Preferred Countries (comma-separated)</Label>
              <Input
                id="preferred-countries"
                value={preferredCountries}
                onChange={(e) => setPreferredCountries(e.target.value)}
                placeholder="United States, United Kingdom, Germany"
                className="transition-all duration-150"
              />
            </div>

            <div className="flex items-center gap-3">
              <input
                id="financial-need"
                type="checkbox"
                checked={profile.preferences?.financialNeed || false}
                onChange={(e) => setProfile({
                  ...profile,
                  preferences: { ...profile.preferences, financialNeed: e.target.checked }
                })}
                className="w-4 h-4 rounded"
              />
              <Label htmlFor="financial-need" className="cursor-pointer">
                I have demonstrated financial need (for scholarship matching)
              </Label>
            </div>
          </CardContent>
        </Card>

        <Button type="submit" className="w-full transition-all duration-150" disabled={saving}>
          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          Save Profile
        </Button>
      </form>

      {/* GDPR Actions */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-base">Data & Privacy</CardTitle>
          <CardDescription>GDPR-compliant data management</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-3">
          <Button variant="outline" onClick={handleExportData} className="flex items-center gap-2 transition-all duration-150">
            <Download className="w-4 h-4" />
            Export My Data
          </Button>
          <Button
            variant="destructive"
            className="flex items-center gap-2 transition-all duration-150"
            onClick={() => {
              if (confirm("Are you sure you want to delete your account? This is irreversible.")) {
                toast.error("Account deletion: Contact support@gradmate.app");
              }
            }}
          >
            <Trash2 className="w-4 h-4" />
            Delete Account
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
