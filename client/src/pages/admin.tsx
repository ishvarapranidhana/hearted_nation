import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { ArrowLeft, Save, Settings as SettingsIcon } from "lucide-react";

export default function Admin() {
  const { toast } = useToast();
  const [apiEndpoint, setApiEndpoint] = useState("");

  // Fetch current settings
  const { data: settings, isLoading } = useQuery({
    queryKey: ["/api/admin/settings"],
  });

  // Set API endpoint when settings load
  useEffect(() => {
    if (settings) {
      const endpointSetting = settings.find((s: any) => s.key === "openai_api_endpoint");
      if (endpointSetting && !apiEndpoint) {
        setApiEndpoint(endpointSetting.value);
      }
    }
  }, [settings, apiEndpoint]);

  // Mutation to update settings
  const updateSettingMutation = useMutation({
    mutationFn: async (data: { key: string; value: string }) => {
      const response = await fetch(`/api/admin/settings/${data.key}`, {
        method: "POST",
        body: JSON.stringify({ value: data.value }),
        headers: { "Content-Type": "application/json" }
      });
      
      if (!response.ok) {
        throw new Error("Failed to update setting");
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/settings"] });
      toast({
        title: "Settings updated",
        description: "API endpoint has been successfully updated."
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update settings. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleSave = () => {
    if (!apiEndpoint.trim()) {
      toast({
        title: "Error", 
        description: "API endpoint cannot be empty.",
        variant: "destructive"
      });
      return;
    }

    updateSettingMutation.mutate({
      key: "openai_api_endpoint",
      value: apiEndpoint.trim()
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p>Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link href="/">
            <Button variant="ghost" className="mb-4" data-testid="button-back-home">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to App
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <SettingsIcon className="h-8 w-8 text-blue-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Admin Settings
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Configure your Hearted Nation platform
              </p>
            </div>
          </div>
        </div>

        {/* API Configuration Card */}
        <Card data-testid="card-api-config">
          <CardHeader>
            <CardTitle>OpenAI API Configuration</CardTitle>
            <CardDescription>
              Configure the API endpoint for OpenAI-compatible services. This allows you to use custom
              or self-hosted AI services with the platform.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="api-endpoint">API Endpoint URL</Label>
              <Input
                id="api-endpoint"
                type="url"
                placeholder="https://api.openai.com"
                value={apiEndpoint}
                onChange={(e) => setApiEndpoint(e.target.value)}
                className="font-mono text-sm"
                data-testid="input-api-endpoint"
              />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Enter the base URL for your OpenAI-compatible API endpoint.
                Default: https://u2ccqj6trs7b.share.zrok.io
              </p>
            </div>

            <div className="flex gap-2 pt-4">
              <Button 
                onClick={handleSave}
                disabled={updateSettingMutation.isPending}
                data-testid="button-save-settings"
              >
                <Save className="h-4 w-4 mr-2" />
                {updateSettingMutation.isPending ? "Saving..." : "Save Settings"}
              </Button>
              
              <Button 
                variant="outline"
                onClick={() => setApiEndpoint("https://u2ccqj6trs7b.share.zrok.io")}
                data-testid="button-reset-default"
              >
                Reset to Default
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Current Settings Display */}
        <Card className="mt-6" data-testid="card-current-settings">
          <CardHeader>
            <CardTitle>Current Configuration</CardTitle>
            <CardDescription>
              Review your current platform settings
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {settings?.map((setting) => (
                <div key={setting.key} className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-700 last:border-0">
                  <span className="font-medium text-gray-700 dark:text-gray-300 capitalize">
                    {setting.key.replace(/_/g, " ")}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400 font-mono break-all max-w-md text-right">
                    {setting.value}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}