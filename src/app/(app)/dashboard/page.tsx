"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { db } from "@/lib/firebase/client";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { UserData, TimelineItem } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  LayoutDashboard,
  Clock,
  CheckCircle,
  XCircle,
  Circle,
  AlertCircle,
  Bell,
  BellOff,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { formatDistanceToNow, isPast, parseISO } from "date-fns";

const STATUS_CONFIG = {
  not_started: { label: "Not Started", icon: Circle, color: "text-muted-foreground" },
  in_progress: { label: "In Progress", icon: AlertCircle, color: "text-yellow-500" },
  submitted: { label: "Submitted", icon: Clock, color: "text-blue-500" },
  accepted: { label: "Accepted", icon: CheckCircle, color: "text-green-500" },
  rejected: { label: "Rejected", icon: XCircle, color: "text-red-500" },
};

function daysUntil(deadline: string): number {
  const d = parseISO(deadline);
  const now = new Date();
  return Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(doc(db, "users", user.uid), (snap) => {
      if (snap.exists()) {
        setUserData({ uid: snap.id, ...snap.data() } as UserData);
      }
      setLoading(false);
    });
    return unsub;
  }, [user]);

  async function updateStatus(index: number, status: TimelineItem["status"]) {
    if (!user || !userData) return;
    const timeline = [...userData.applicationTimeline];
    timeline[index] = { ...timeline[index], status };
    await updateDoc(doc(db, "users", user.uid), { applicationTimeline: timeline });
    toast.success("Status updated");
  }

  async function toggleReminder(index: number) {
    if (!user || !userData) return;
    const timeline = [...userData.applicationTimeline];
    timeline[index] = { ...timeline[index], reminders: !timeline[index].reminders };
    await updateDoc(doc(db, "users", user.uid), { applicationTimeline: timeline });
    toast.success(timeline[index].reminders ? "Reminders enabled" : "Reminders disabled");
  }

  async function removeFromTimeline(index: number) {
    if (!user || !userData) return;
    const timeline = userData.applicationTimeline.filter((_, i) => i !== index);
    await updateDoc(doc(db, "users", user.uid), { applicationTimeline: timeline });
    toast.success("Removed from timeline");
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  const timeline = userData?.applicationTimeline || [];
  const total = timeline.length;
  const submitted = timeline.filter((t) => t.status === "submitted" || t.status === "accepted").length;
  const upcoming = timeline.filter((t) => {
    const days = daysUntil(t.deadline);
    return days > 0 && days <= 30;
  }).length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <LayoutDashboard className="w-6 h-6 text-primary" />
          Application Dashboard
        </h1>
        <p className="text-muted-foreground mt-1">Track your applications and deadlines</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-border/50">
          <CardContent className="p-5">
            <div className="text-2xl font-bold">{total}</div>
            <div className="text-sm text-muted-foreground mt-1">Programs Tracked</div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-5">
            <div className="text-2xl font-bold text-blue-400">{submitted}</div>
            <div className="text-sm text-muted-foreground mt-1">Applications Submitted</div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-5">
            <div className="text-2xl font-bold text-yellow-400">{upcoming}</div>
            <div className="text-sm text-muted-foreground mt-1">Deadlines in 30 Days</div>
          </CardContent>
        </Card>
      </div>

      {total > 0 && (
        <Card className="border-border/50">
          <CardContent className="p-5">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">Overall Progress</span>
              <span>{total > 0 ? Math.round((submitted / total) * 100) : 0}%</span>
            </div>
            <Progress value={total > 0 ? (submitted / total) * 100 : 0} className="h-2" />
          </CardContent>
        </Card>
      )}

      {/* Timeline */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-lg">Application Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          {timeline.length === 0 ? (
            <div className="text-center py-12">
              <LayoutDashboard className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No applications tracked yet.</p>
              <p className="text-sm text-muted-foreground mt-1">
                Save programs from the{" "}
                <Link href="/programs" className="text-primary hover:underline">
                  Programs
                </Link>{" "}
                page to start tracking.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {timeline
                .slice()
                .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
                .map((item, index) => {
                  const days = daysUntil(item.deadline);
                  const overdue = isPast(parseISO(item.deadline)) && item.status !== "submitted" && item.status !== "accepted";
                  const StatusIcon = STATUS_CONFIG[item.status].icon;

                  return (
                    <div
                      key={index}
                      className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-lg border border-border/50 hover:border-primary/20 transition-all duration-150"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <StatusIcon className={`w-4 h-4 shrink-0 ${STATUS_CONFIG[item.status].color}`} />
                          <span className="font-medium text-sm truncate">{item.programName}</span>
                        </div>
                        <div className="text-xs text-muted-foreground mt-1 pl-6">{item.university}</div>
                        <div className="flex items-center gap-2 mt-2 pl-6">
                          <Badge
                            variant={overdue ? "destructive" : days <= 7 ? "default" : "secondary"}
                            className="text-xs"
                          >
                            {overdue
                              ? "Overdue"
                              : days === 0
                              ? "Due today"
                              : days < 0
                              ? `${Math.abs(days)}d ago`
                              : `${days} days left`}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {new Date(item.deadline).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <Select
                          value={item.status}
                          onValueChange={(v) => updateStatus(index, v as TimelineItem["status"])}
                        >
                          <SelectTrigger className="w-36 h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(STATUS_CONFIG).map(([value, config]) => (
                              <SelectItem key={value} value={value} className="text-xs">
                                {config.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 transition-all duration-150"
                          onClick={() => toggleReminder(index)}
                          title={item.reminders ? "Disable reminders" : "Enable reminders"}
                        >
                          {item.reminders ? (
                            <Bell className="w-4 h-4 text-primary" />
                          ) : (
                            <BellOff className="w-4 h-4 text-muted-foreground" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive transition-all duration-150"
                          onClick={() => removeFromTimeline(index)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
