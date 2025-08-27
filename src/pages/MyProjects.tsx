import { DashboardLayout } from "@/components/layout/DashboardLayout"

export default function MyProjects() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">My Projects</h1>
          <p className="text-muted-foreground mt-2">Manage your active and completed projects</p>
        </div>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Projects page coming soon...</p>
        </div>
      </div>
    </DashboardLayout>
  )
}