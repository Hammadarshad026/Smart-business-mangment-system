export default function SettingsPage() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-lg font-semibold text-slate-900">Settings</h1>
      <p className="mt-2 text-sm text-slate-500">
        Configure organization preferences, role policies, and notification settings.
      </p>
      <div className="mt-6 grid gap-3 text-sm text-slate-700">
        <div className="rounded-lg border border-slate-200 p-4">Organization timezone: UTC</div>
        <div className="rounded-lg border border-slate-200 p-4">Attendance policy: 9:00 AM Check-in</div>
        <div className="rounded-lg border border-slate-200 p-4">Salary cycle: Monthly</div>
      </div>
    </div>
  );
}
