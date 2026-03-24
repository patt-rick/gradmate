"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { db } from "@/lib/firebase/client";
import { doc, getDoc } from "firebase/firestore";
import { UserData, UserProfile } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Loader2, Copy, Download, AlertCircle } from "lucide-react";
import { toast } from "sonner";

const DISCLAIMER = "This is an AI-generated draft. Review and personalize before submitting.";

export default function GeneratePage() {
  const { user, getToken } = useAuth();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<string>("");
  const [activeTab, setActiveTab] = useState("sop");

  // Form state
  const [programName, setProgramName] = useState("");
  const [university, setUniversity] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");

  useEffect(() => {
    if (!user) return;
    getDoc(doc(db, "users", user.uid)).then((snap) => {
      if (snap.exists()) {
        const data = snap.data() as UserData;
        setUserProfile(data.profile || null);
      }
      setLoadingProfile(false);
    });
  }, [user]);

  async function handleGenerate() {
    if (!userProfile) {
      toast.error("Please complete your profile first");
      return;
    }
    setGenerating(true);
    setResult("");
    try {
      const token = await getToken();
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          type: activeTab,
          userProfile,
          programName: programName || undefined,
          university: university || undefined,
          additionalInfo: additionalInfo || undefined,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Generation failed");
      }

      const data = await res.json();
      setResult(data.content);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to generate";
      toast.error(errorMessage);
    } finally {
      setGenerating(false);
    }
  }

  function copyToClipboard() {
    navigator.clipboard.writeText(result);
    toast.success("Copied to clipboard");
  }

  function downloadAsText() {
    const blob = new Blob([result], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gradmate-${activeTab}-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loadingProfile) {
    return (
      <div className="max-w-3xl space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <FileText className="w-6 h-6 text-primary" />
          AI Document Generator
        </h1>
        <p className="text-muted-foreground mt-1">
          Generate personalized application materials with AI assistance
        </p>
      </div>

      {!userProfile && (
        <Alert>
          <AlertCircle className="w-4 h-4" />
          <AlertDescription>
            Please complete your{" "}
            <a href="/profile" className="text-primary hover:underline font-medium">profile</a>{" "}
            to generate personalized documents.
          </AlertDescription>
        </Alert>
      )}

      <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); setResult(""); }}>
        <TabsList className="grid grid-cols-2 w-full max-w-xs">
          <TabsTrigger value="sop">Statement of Purpose</TabsTrigger>
          <TabsTrigger value="cv">CV Template</TabsTrigger>
        </TabsList>

        <TabsContent value="sop" className="space-y-4 mt-4">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="text-base">SOP Generator</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="program">Program Name (optional)</Label>
                  <Input
                    id="program"
                    value={programName}
                    onChange={(e) => setProgramName(e.target.value)}
                    placeholder="MS in Computer Science"
                    className="transition-all duration-150"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="university">University (optional)</Label>
                  <Input
                    id="university"
                    value={university}
                    onChange={(e) => setUniversity(e.target.value)}
                    placeholder="MIT"
                    className="transition-all duration-150"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="info">Additional Information (optional)</Label>
                <Textarea
                  id="info"
                  value={additionalInfo}
                  onChange={(e) => setAdditionalInfo(e.target.value)}
                  placeholder="Research experience, publications, specific interests, career goals..."
                  rows={3}
                  className="transition-all duration-150"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cv" className="space-y-4 mt-4">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="text-base">CV Template Generator</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="cv-info">Additional Information (optional)</Label>
                <Textarea
                  id="cv-info"
                  value={additionalInfo}
                  onChange={(e) => setAdditionalInfo(e.target.value)}
                  placeholder="Publications, awards, work experience, skills, languages..."
                  rows={3}
                  className="transition-all duration-150"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Button
        onClick={handleGenerate}
        disabled={!userProfile || generating}
        className="w-full transition-all duration-150"
        size="lg"
      >
        {generating ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin mr-2" />
            Generating with AI...
          </>
        ) : (
          `Generate ${activeTab === "sop" ? "Statement of Purpose" : "CV Template"}`
        )}
      </Button>

      {result && (
        <div className="space-y-3">
          <Alert className="border-yellow-500/30 bg-yellow-500/10">
            <AlertCircle className="w-4 h-4 text-yellow-500" />
            <AlertDescription className="text-yellow-200 text-sm">
              <strong>{DISCLAIMER}</strong>
            </AlertDescription>
          </Alert>

          <Card className="border-border/50">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Generated {activeTab === "sop" ? "Statement of Purpose" : "CV Template"}
                <Badge variant="secondary" className="text-xs">AI Draft</Badge>
              </CardTitle>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={copyToClipboard} className="transition-all duration-150">
                  <Copy className="w-3.5 h-3.5 mr-1" />
                  Copy
                </Button>
                <Button variant="outline" size="sm" onClick={downloadAsText} className="transition-all duration-150">
                  <Download className="w-3.5 h-3.5 mr-1" />
                  Download
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Textarea
                value={result}
                onChange={(e) => setResult(e.target.value)}
                rows={20}
                className="font-mono text-sm transition-all duration-150 resize-y"
              />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
