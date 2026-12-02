/**
 * PatientList.jsx - Searchable and filterable list of all OPD patients (`/doctor/patients`).
 * Supports filtering by search text (name, token, ABHA ID, complaint), priority, and visit status.
 */
import { useMemo, useState } from 'react'; // Memoized filtering and filter inputs
import { useNavigate } from 'react-router-dom'; // Row click navigation
import { Search } from 'lucide-react'; // Search input icon
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Loader from '@/components/common/Loader';
import DataTable from '@/components/features/DataTable';
import { PriorityBadge } from '@/components/features/PatientCard';
import useQueue from '@/hooks/useQueue'; // Live queue data
import { useLanguage } from '@/context/LanguageContext'; // UI translations
import { ROUTES } from '@/utils/constants'; // Patient details URL helper
import { formatDateTime } from '@/utils/helpers'; // Arrival timestamp formatter

export default function PatientList() {
  const { queue, loading, error } = useQueue();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [q, setQ] = useState(''); // Search query string
  const [priority, setPriority] = useState(''); // Priority filter ('emergency' | 'high' | 'routine' | '')
  const [status, setStatus] = useState(''); // Status filter

  // Localized labels for visit status filter & table column
  const statusLabels = {
    waiting: t('doctor.status.waiting'),
    'in-consultation': t('doctor.status.in-consultation'),
    completed: t('doctor.status.completed'),
  };

  // Recompute filtered patient rows when queue or any filter control changes
  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return queue.filter((r) =>
      (!term || [r.name, r.token, r.abha, r.summary?.chiefComplaint].some((x) => x?.toLowerCase().includes(term))) &&
      (!priority || r.priority === priority) && (!status || r.status === status));
  }, [queue, q, priority, status]);

  if (loading) return <Loader label={t('doctor.loadingPatients')} />;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <div className="stack-lg">
      <h1 className="h-xl">{t('doctor.navPatients')}</h1>
      <Card>
        {/* Filter bar: search box + priority & status dropdowns */}
        <div className="filters">
          <Input label={t('common.search')} icon={Search} placeholder={t('doctor.searchPlaceholder')} value={q} onChange={(e) => setQ(e.target.value)} />
          <Select label={t('doctor.colPriority')} placeholder={t('common.all')} value={priority} onChange={(e) => setPriority(e.target.value)}
            options={[
              { value: 'emergency', label: t('doctor.priority.emergency') },
              { value: 'high', label: t('doctor.priority.high') },
              { value: 'routine', label: t('doctor.priority.routine') },
            ]} />
          <Select label={t('admin.colStatus')} placeholder={t('common.all')} value={status} onChange={(e) => setStatus(e.target.value)}
            options={Object.entries(statusLabels).map(([value, label]) => ({ value, label }))} />
        </div>
        {/* Filtered patient table */}
        <DataTable
          rows={rows}
          onRowClick={(r) => navigate(ROUTES.doctor.patient(r.id))}
          empty={t('doctor.noMatch')}
          columns={[
            { key: 'token', header: t('doctor.colToken'), render: (r) => <strong>{r.token}</strong> },
            { key: 'name', header: t('doctor.colPatient'), render: (r) => <>{r.name}<span className="muted block">{r.abha || t('doctor.noAbha')}</span></> },
            { key: 'dept', header: t('admin.colDept'), render: (r) => r.department },
            { key: 'priority', header: t('doctor.colPriority'), render: (r) => <PriorityBadge priority={r.priority} /> },
            { key: 'status', header: t('admin.colStatus'), render: (r) => statusLabels[r.status] ?? r.status },
            { key: 'arrived', header: t('doctor.colArrived'), render: (r) => formatDateTime(r.createdAt) },
          ]}
        />
      </Card>
    </div>
  );
}
