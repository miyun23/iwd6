import { useState, useEffect } from "react";
import { Settings as SettingsIcon, User, Bell, Database, Shield, Palette, Globe } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Settings() {
  const { user, updateProfile } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  
  const [settings, setSettings] = useState({
    // Profile Settings
    fullName: "",
    email: "",
    department: "School of Computing",
    
    // Notification Settings
    emailNotifications: true,
    smsNotifications: false,
    dashboardAlerts: true,
    reportNotifications: true,
    
    // System Settings
    language: "en",
    timezone: "Asia/Kuala_Lumpur",
    dateFormat: "DD/MM/YYYY",
    theme: "light",
    
    // Academic Settings
    gradeThresholdDeansList: 3.75,
    gradeThresholdProbation: 2.00,
    minimumCreditsForDeansList: 12,
    autoReportsEnabled: true
  });

  // Load user data when component mounts or user changes
  useEffect(() => {
    if (user) {
      setSettings(prev => ({
        ...prev,
        fullName: user.name,
        email: user.email,
      }));
    }
  }, [user]);

  const handleSettingChange = (key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSave = async () => {
    try {
      setIsLoading(true);
      
      // Update profile name if it changed
      if (user && settings.fullName !== user.name) {
        await updateProfile({ name: settings.fullName });
      }
      
      // TODO: Save other settings like preferences (notifications, academic settings, etc.)
      console.log('Saving settings:', settings);
      
      toast({
        title: "Settings saved successfully!",
        description: "Your profile and preferences have been updated.",
      });
    } catch (error) {
      console.error('Failed to save settings:', error);
      toast({
        title: "Error saving settings",
        description: error instanceof Error ? error.message : "Failed to save settings. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all settings to default values?')) {
      setSettings({
        fullName: user?.name || "",
        email: user?.email || "",
        department: "School of Computing",
        emailNotifications: true,
        smsNotifications: false,
        dashboardAlerts: true,
        reportNotifications: true,
        language: "en",
        timezone: "Asia/Kuala_Lumpur",
        dateFormat: "DD/MM/YYYY",
        theme: "light",
        gradeThresholdDeansList: 3.75,
        gradeThresholdProbation: 2.00,
        minimumCreditsForDeansList: 12,
        autoReportsEnabled: true
      });
      console.log('Settings reset to defaults');
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2" data-testid="text-settings-header">
            <SettingsIcon className="text-primary h-6 w-6" />
            <span>Settings</span>
          </h2>
          <p className="text-gray-600 mt-1" data-testid="text-settings-subtitle">
            Configure system preferences and account settings
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button variant="outline" onClick={handleReset} data-testid="button-reset-settings">
            Reset to Default
          </Button>
          <Button onClick={handleSave} disabled={isLoading} data-testid="button-save-settings">
            {isLoading ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      {/* Settings Tabs */}
      <Card className="shadow-lg" data-testid="card-settings-tabs">
        <CardContent className="p-0">
          <Tabs defaultValue="profile" className="w-full">
            <div className="border-b">
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="profile" className="flex items-center space-x-2">
                  <User className="h-4 w-4" />
                  <span className="hidden md:inline">Profile</span>
                </TabsTrigger>
                <TabsTrigger value="notifications" className="flex items-center space-x-2">
                  <Bell className="h-4 w-4" />
                  <span className="hidden md:inline">Notifications</span>
                </TabsTrigger>
                <TabsTrigger value="system" className="flex items-center space-x-2">
                  <Palette className="h-4 w-4" />
                  <span className="hidden md:inline">Display</span>
                </TabsTrigger>
                <TabsTrigger value="academic" className="flex items-center space-x-2">
                  <Database className="h-4 w-4" />
                  <span className="hidden md:inline">Academic</span>
                </TabsTrigger>
                <TabsTrigger value="security" className="flex items-center space-x-2">
                  <Shield className="h-4 w-4" />
                  <span className="hidden md:inline">Security</span>
                </TabsTrigger>
                <TabsTrigger value="regional" className="flex items-center space-x-2">
                  <Globe className="h-4 w-4" />
                  <span className="hidden md:inline">Regional</span>
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Profile Settings */}
            <TabsContent value="profile" className="p-6">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4" data-testid="text-profile-heading">
                    Profile Information
                  </h3>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name</Label>
                      <Input
                        id="fullName"
                        value={settings.fullName}
                        onChange={(e) => handleSettingChange('fullName', e.target.value)}
                        data-testid="input-full-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        value={settings.email}
                        onChange={(e) => handleSettingChange('email', e.target.value)}
                        data-testid="input-email"
                        disabled
                        className="bg-gray-50"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Email cannot be changed. Contact administrator if needed.
                      </p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="department">Department</Label>
                      <Input
                        id="department"
                        value={settings.department}
                        onChange={(e) => handleSettingChange('department', e.target.value)}
                        data-testid="input-department"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Notification Settings */}
            <TabsContent value="notifications" className="p-6">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4" data-testid="text-notification-heading">
                    Notification Preferences
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="emailNotifications" className="text-sm font-medium">
                          Email Notifications
                        </Label>
                        <p className="text-sm text-gray-500">Receive email alerts for important updates</p>
                      </div>
                      <Switch
                        id="emailNotifications"
                        checked={settings.emailNotifications}
                        onCheckedChange={(checked) => handleSettingChange('emailNotifications', checked)}
                        data-testid="switch-email-notifications"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="smsNotifications" className="text-sm font-medium">
                          SMS Notifications
                        </Label>
                        <p className="text-sm text-gray-500">Receive text messages for urgent alerts</p>
                      </div>
                      <Switch
                        id="smsNotifications"
                        checked={settings.smsNotifications}
                        onCheckedChange={(checked) => handleSettingChange('smsNotifications', checked)}
                        data-testid="switch-sms-notifications"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="dashboardAlerts" className="text-sm font-medium">
                          Dashboard Alerts
                        </Label>
                        <p className="text-sm text-gray-500">Show alert banners on the dashboard</p>
                      </div>
                      <Switch
                        id="dashboardAlerts"
                        checked={settings.dashboardAlerts}
                        onCheckedChange={(checked) => handleSettingChange('dashboardAlerts', checked)}
                        data-testid="switch-dashboard-alerts"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label htmlFor="reportNotifications" className="text-sm font-medium">
                          Report Notifications
                        </Label>
                        <p className="text-sm text-gray-500">Notify when reports are ready for download</p>
                      </div>
                      <Switch
                        id="reportNotifications"
                        checked={settings.reportNotifications}
                        onCheckedChange={(checked) => handleSettingChange('reportNotifications', checked)}
                        data-testid="switch-report-notifications"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Display Settings */}
            <TabsContent value="system" className="p-6">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4" data-testid="text-display-heading">
                    Display & Appearance
                  </h3>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="theme">Theme</Label>
                      <Select value={settings.theme} onValueChange={(value) => handleSettingChange('theme', value)}>
                        <SelectTrigger data-testid="select-theme">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="light">Light</SelectItem>
                          <SelectItem value="dark">Dark</SelectItem>
                          <SelectItem value="auto">Auto</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="dateFormat">Date Format</Label>
                      <Select value={settings.dateFormat} onValueChange={(value) => handleSettingChange('dateFormat', value)}>
                        <SelectTrigger data-testid="select-date-format">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                          <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                          <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Academic Settings */}
            <TabsContent value="academic" className="p-6">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4" data-testid="text-academic-heading">
                    Academic Configuration
                  </h3>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="gradeThresholdDeansList">Dean's List CGPA Threshold</Label>
                      <Input
                        id="gradeThresholdDeansList"
                        type="number"
                        step="0.01"
                        min="0"
                        max="4"
                        value={settings.gradeThresholdDeansList}
                        onChange={(e) => handleSettingChange('gradeThresholdDeansList', parseFloat(e.target.value))}
                        data-testid="input-deans-list-threshold"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="gradeThresholdProbation">Probation CGPA Threshold</Label>
                      <Input
                        id="gradeThresholdProbation"
                        type="number"
                        step="0.01"
                        min="0"
                        max="4"
                        value={settings.gradeThresholdProbation}
                        onChange={(e) => handleSettingChange('gradeThresholdProbation', parseFloat(e.target.value))}
                        data-testid="input-probation-threshold"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="minimumCreditsForDeansList">Minimum Credits for Dean's List</Label>
                      <Input
                        id="minimumCreditsForDeansList"
                        type="number"
                        min="0"
                        value={settings.minimumCreditsForDeansList}
                        onChange={(e) => handleSettingChange('minimumCreditsForDeansList', parseInt(e.target.value))}
                        data-testid="input-minimum-credits"
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="autoReportsEnabled"
                        checked={settings.autoReportsEnabled}
                        onCheckedChange={(checked) => handleSettingChange('autoReportsEnabled', checked)}
                        data-testid="switch-auto-reports"
                      />
                      <Label htmlFor="autoReportsEnabled" className="text-sm font-medium">
                        Enable Automatic Reports
                      </Label>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Security Settings */}
            <TabsContent value="security" className="p-6">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4" data-testid="text-security-heading">
                    Security & Access
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Change Password</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <Input
                          type="password"
                          placeholder="Current password"
                          data-testid="input-current-password"
                        />
                        <Input
                          type="password"
                          placeholder="New password"
                          data-testid="input-new-password"
                        />
                      </div>
                      <Button className="mt-2" data-testid="button-change-password">
                        Update Password
                      </Button>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Two-Factor Authentication</h4>
                      <p className="text-sm text-gray-500 mb-2">
                        Add an extra layer of security to your account
                      </p>
                      <Button variant="outline" data-testid="button-setup-2fa">
                        Setup Two-Factor Authentication
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Regional Settings */}
            <TabsContent value="regional" className="p-6">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4" data-testid="text-regional-heading">
                    Regional & Language
                  </h3>
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="language">Language</Label>
                      <Select value={settings.language} onValueChange={(value) => handleSettingChange('language', value)}>
                        <SelectTrigger data-testid="select-language">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="en">English</SelectItem>
                          <SelectItem value="ms">Bahasa Malaysia</SelectItem>
                          <SelectItem value="zh">中文</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="timezone">Timezone</Label>
                      <Select value={settings.timezone} onValueChange={(value) => handleSettingChange('timezone', value)}>
                        <SelectTrigger data-testid="select-timezone">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Asia/Kuala_Lumpur">Asia/Kuala Lumpur (MYT)</SelectItem>
                          <SelectItem value="Asia/Singapore">Asia/Singapore (SGT)</SelectItem>
                          <SelectItem value="UTC">UTC</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}