import { Plus, Zap, TrendingUp, Upload, Bell, Play, Download, Eye, Share2 } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";

interface DashboardProps {
  setActiveTab: (tab: string) => void;
}

export function Dashboard({ setActiveTab }: DashboardProps) {
  const recentActivity = [
    {
      id: 1,
      type: "video_generated",
      title: "Instagram Story - Summer Sale",
      template: "Instagram Story",
      status: "completed",
      timestamp: "2 hours ago",
    },
    {
      id: 2,
      type: "training_started",
      title: "Brand Asset Training",
      template: "Custom Training",
      status: "in_progress",
      timestamp: "4 hours ago",
    },
    {
      id: 3,
      type: "video_generated",
      title: "LinkedIn Ad - Product Launch",
      template: "LinkedIn Video",
      status: "completed",
      timestamp: "6 hours ago",
    },
    {
      id: 4,
      type: "assets_uploaded",
      title: "Logo and Brand Colors",
      template: "Brand Assets",
      status: "completed",
      timestamp: "1 day ago",
    },
  ];

  const stats = [
    { label: "Videos Generated", value: "247", trend: "+12%" },
    { label: "Templates Used", value: "18", trend: "+3%" },
    { label: "Training Jobs", value: "5", trend: "+2%" },
    { label: "Total Views", value: "12.4K", trend: "+24%" },
  ];

  const notifications = [
    {
      id: 1,
      type: "success",
      message: "Brand training completed successfully",
      timestamp: "1 hour ago",
    },
    {
      id: 2,
      type: "info",
      message: "New Instagram template available",
      timestamp: "3 hours ago",
    },
    {
      id: 3,
      type: "warning",
      message: "Video generation queue is full",
      timestamp: "5 hours ago",
    },
  ];

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-semibold mb-2">Welcome back!</h1>
        <p className="text-muted-foreground">
          Create engaging video ads with AI-powered generation
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <Button
          size="lg"
          className="h-auto p-6 flex flex-col items-center gap-3"
          onClick={() => setActiveTab("scene-builder")}
        >
          <Plus className="w-8 h-8" />
          <div className="text-center">
            <div className="font-medium">Build Scene by Scene</div>
            <div className="text-sm opacity-90">Manual scene creation & control</div>
          </div>
        </Button>

        <Button
          size="lg"
          className="h-auto p-6 flex flex-col items-center gap-3"
          variant="outline"
          onClick={() => setActiveTab("content-studio")}
        >
          <Zap className="w-8 h-8" />
          <div className="text-center">
            <div className="font-medium">Quick Generate</div>
            <div className="text-sm opacity-90">Generate with AI prompts</div>
          </div>
        </Button>

        <Button
          size="lg"
          variant="outline"
          className="h-auto p-6 flex flex-col items-center gap-3"
          onClick={() => setActiveTab("my-assets")}
        >
          <Upload className="w-8 h-8" />
          <div className="text-center">
            <div className="font-medium">My Assets</div>
            <div className="text-sm text-muted-foreground">Create & manage assets</div>
          </div>
        </Button>

        <Button
          size="lg"
          variant="outline"
          className="h-auto p-6 flex flex-col items-center gap-3"
          onClick={() => setActiveTab("posts")}
        >
          <Share2 className="w-8 h-8" />
          <div className="text-center">
            <div className="font-medium">Posts</div>
            <div className="text-sm text-muted-foreground">Share to social media</div>
          </div>
        </Button>

        <Button
          size="lg"
          variant="outline"
          className="h-auto p-6 flex flex-col items-center gap-3"
          onClick={() => setActiveTab("analytics")}
        >
          <TrendingUp className="w-8 h-8" />
          <div className="text-center">
            <div className="font-medium">View Analytics</div>
            <div className="text-sm text-muted-foreground">Performance insights</div>
          </div>
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Stats Overview */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h2 className="text-xl font-medium mb-4">Overview</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {stats.map((stat, index) => (
                <Card key={index}>
                  <CardContent className="p-4">
                    <div className="text-2xl font-semibold">{stat.value}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                    <div className="text-xs text-green-600 mt-1">{stat.trend}</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div>
            <h2 className="text-xl font-medium mb-4">Recent Activity</h2>
            <Card>
              <CardContent className="p-0">
                <div className="divide-y">
                  {recentActivity.map((activity) => (
                    <div key={activity.id} className="p-4 flex items-center gap-4">
                      <div className="w-10 h-10 bg-secondary rounded-lg flex items-center justify-center">
                        {activity.type === "video_generated" && <Play className="w-5 h-5" />}
                        {activity.type === "training_started" && <Zap className="w-5 h-5" />}
                        {activity.type === "assets_uploaded" && <Upload className="w-5 h-5" />}
                      </div>
                      <div className="flex-1">
                        <div className="font-medium">{activity.title}</div>
                        <div className="text-sm text-muted-foreground">
                          {activity.template} • {activity.timestamp}
                        </div>
                      </div>
                      <Badge
                        variant={activity.status === "completed" ? "default" : "secondary"}
                      >
                        {activity.status === "in_progress" ? "In Progress" : "Completed"}
                      </Badge>
                      {activity.status === "completed" && activity.type === "video_generated" && (
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="outline">
                            <Download className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Notifications */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Bell className="w-5 h-5" />
            <h2 className="text-xl font-medium">Notifications</h2>
          </div>
          <div className="space-y-3">
            {notifications.map((notification) => (
              <Card key={notification.id}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-2 ${
                      notification.type === "success" ? "bg-green-500" :
                      notification.type === "warning" ? "bg-yellow-500" : "bg-blue-500"
                    }`} />
                    <div className="flex-1">
                      <p className="text-sm">{notification.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {notification.timestamp}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Current Training Progress */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-base">Training Progress</CardTitle>
              <CardDescription>Brand Asset Fine-tuning</CardDescription>
            </CardHeader>
            <CardContent>
              <Progress value={67} className="mb-2" />
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>67% complete</span>
                <span>~15 min remaining</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}