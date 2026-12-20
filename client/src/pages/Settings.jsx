
import { Settings as SettingsIcon, User, Shield, Palette } from "lucide-react";
import GlassCard from "../components/ui/GlassCard";

export default function Settings() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F1B3D] dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your account and preferences.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <GlassCard>
          <div className="flex items-center gap-3">
            <User className="text-emerald-500" />
            <div>
              <h2 className="font-semibold dark:text-white">Profile</h2>
              <p className="text-sm text-slate-500">Manage your personal information.</p>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-3">
            <Shield className="text-emerald-500" />
            <div>
              <h2 className="font-semibold dark:text-white">Security</h2>
              <p className="text-sm text-slate-500">Manage your account security.</p>
            </div>
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-3">
            <Palette className="text-emerald-500" />
            <div>
              <h2 className="font-semibold dark:text-white">Appearance</h2>
              <p className="text-sm text-slate-500">Customize your application theme.</p>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
