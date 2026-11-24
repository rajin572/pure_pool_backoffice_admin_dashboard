import { useState } from 'react';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReuseTabs, { ReuseTabOption } from '@/Components/ui/CustomUi/ReuseTabs';
import BusinessPoliciesTab from '@/Components/Administration/BusinessPoliciesTab';
import AuditLogTab from '@/Components/Administration/AuditLogTab';

type TTab = 'policies' | 'audit';

const TABS: ReuseTabOption[] = [
  { label: 'Business policies', value: 'policies' },
  { label: 'Audit log', value: 'audit' },
];

export default function AdministrationPage() {
  const [tab, setTab] = useState<TTab>('policies');

  return (
    <PageWraper title="Administration" description="Business policies, defaults and the audit trail">
      <div className="flex flex-col gap-6">
        <ReuseTabs options={TABS} value={tab} onChange={(v) => setTab(v as TTab)} />
        {tab === 'policies' ? <BusinessPoliciesTab /> : <AuditLogTab />}
      </div>
    </PageWraper>
  );
}
