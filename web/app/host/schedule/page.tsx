import { getHostWorkspace } from '@/lib/host-workspace';
import { HostHeading, ScheduleView } from '../workspace-components';
export default async function HostSchedule() { const workspace = await getHostWorkspace(); return <main><HostHeading title="Schedule & bookings" /><ScheduleView workspace={workspace} now={new Date().toISOString()} /></main>; }
