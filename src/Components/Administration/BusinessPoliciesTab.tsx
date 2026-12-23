import { Link } from 'react-router-dom';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import PolicyCard, { PolicyFieldConfig } from './PolicyCard';
import ChemicalAllowancePolicyCard from './ChemicalAllowancePolicyCard';
import { COMMERCIAL_POLICY_KEYS, TPolicyKey } from '@/types';
import { useGetSettingsQuery } from '@/redux/features/administration/administrationApi';
import { useGetMeQuery } from '@/redux/features/auth/authApi';

const REVIEW_FIELD_OPTIONS = [
  'poolType', 'shape', 'volumeM3', 'length', 'width', 'depth', 'maxDepth', 'waterType', 'surfaceType', 'address',
].map((v) => ({ value: v, label: v }));

const VISIT_TYPE_OPTIONS = ['EXTRA', 'EMERGENCY', 'REPAIR', 'INSPECTION'].map((v) => ({ value: v, label: v }));

export default function BusinessPoliciesTab() {
  const { data, isFetching, isError, error } = useGetSettingsQuery();
  const { data: meRes } = useGetMeQuery();
  const role = meRes?.data.role;
  const isAdmin = role === 'ADMIN';

  if (isFetching && !data) {
    return <div className="py-20 flex justify-center"><SpinLoader /></div>;
  }

  if (isError || !data) {
    return (
      <div className="py-20 text-center text-sm text-[#D6493C]">
        {(error as { data?: { error?: { message?: string } } })?.data?.error?.message || 'Could not load settings.'}
      </div>
    );
  }

  const policies = data.meta.effectivePolicies;
  const canEdit = (key: TPolicyKey) => !COMMERCIAL_POLICY_KEYS.includes(key) || isAdmin;

  const repairBillingFields: PolicyFieldConfig[] = [
    { key: 'clientApproved', label: 'Client approved', type: 'boolean' },
    { key: 'depositThresholdEUR', label: 'Deposit applies from', type: 'number', suffix: '€' },
    { key: 'depositPercentage', label: 'Deposit percentage', type: 'percent', suffix: '%' },
    { key: 'signatureThresholdEUR', label: 'Signature required from', type: 'number', suffix: '€' },
  ];

  const extraVisitFields: PolicyFieldConfig[] = [
    { key: 'clientApproved', label: 'Client approved', type: 'boolean' },
    { key: 'enabled', label: 'Enabled', type: 'boolean' },
    { key: 'autoApplyOnCompletion', label: 'Auto-apply on visit completion', type: 'boolean' },
    { key: 'freeVisitsPerYear', label: 'Free visits per year', type: 'int' },
    { key: 'scope', label: 'Scope', type: 'static', staticValue: 'Per pool, per contract year' },
    { key: 'visitTypes', label: 'Applies to visit types', type: 'multiselect', options: VISIT_TYPE_OPTIONS },
  ];

  const poolCorrectionFields: PolicyFieldConfig[] = [
    { key: 'clientApproved', label: 'Client approved', type: 'boolean' },
    { key: 'allowPriceAdjustment', label: 'Allow a price-adjustment quote on approval', type: 'boolean' },
    { key: 'reviewFields', label: 'Fields that need office review', type: 'multiselect', options: REVIEW_FIELD_OPTIONS },
  ];

  const reportFlagFields: PolicyFieldConfig[] = [
    { key: 'minPhotosEach', label: 'Minimum photos (before/after, each)', type: 'int' },
    { key: 'shortVisitMinutes', label: 'Flag visits shorter than', type: 'int', suffix: 'min' },
    { key: 'flagIdenticalReadings', label: 'Flag identical readings to last visit', type: 'boolean' },
  ];

  const quoteDefaultsFields: PolicyFieldConfig[] = [
    { key: 'validDays', label: 'Valid for', type: 'int', suffix: 'days' },
    { key: 'taxRate', label: 'Tax rate', type: 'percent', suffix: '%' },
    { key: 'minTechnicianPhotos', label: 'Minimum technician photos', type: 'int' },
  ];

  const invoiceDefaultsFields: PolicyFieldConfig[] = [
    { key: 'dueDays', label: 'Due in', type: 'int', suffix: 'days' },
    { key: 'taxRate', label: 'Tax rate', type: 'percent', suffix: '%' },
  ];

  const contractDefaultsFields: PolicyFieldConfig[] = [
    { key: 'renewalReminderDays', label: 'Renewal reminder', type: 'int', suffix: 'days before' },
    { key: 'endingSoonDays', label: '"Ending soon" tab threshold', type: 'int', suffix: 'days' },
  ];

  const companyFields: PolicyFieldConfig[] = [
    { key: 'name', label: 'Company name', type: 'text' },
    { key: 'taxId', label: 'Tax ID (NIF/CIF)', type: 'text' },
    { key: 'address', label: 'Address', type: 'text' },
    { key: 'email', label: 'Email', type: 'text' },
    { key: 'phone', label: 'Phone', type: 'text' },
    { key: 'website', label: 'Website', type: 'text' },
  ];

  return (
    <div className="space-y-5">
      {policies.companyProfile && (
        <PolicyCard
          policyKey="companyProfile"
          title="Company details"
          description="Printed on every quote, invoice, contract and service report PDF."
          fields={companyFields}
          value={policies.companyProfile}
          canEdit={canEdit('companyProfile')}
        />
      )}
      {policies.visitTariffs && (
        <PolicyCard
          policyKey="visitTariffs"
          title="Visit tariffs"
          description="“Tarifas por visita” on the terms page of every plan quote. Net of VAT."
          fields={[
            { key: 'ordinaryVisitEUR', label: 'Ordinary visit', type: 'number', suffix: '€' },
            { key: 'emergencyInHoursEUR', label: 'Emergency in working hours', type: 'number', suffix: '€' },
          ]}
          value={policies.visitTariffs}
          canEdit={canEdit('visitTariffs')}
        />
      )}
      {policies.costPolicy && (
        <PolicyCard
          policyKey="costPolicy"
          title="Costs"
          description="Prices and services > Costs shows the largest discount that keeps at least this margin."
          fields={[{ key: 'minMarginPercent', label: 'Minimum margin', type: 'percent', suffix: '%' }]}
          value={policies.costPolicy}
          canEdit={canEdit('costPolicy')}
        />
      )}
      {policies.warrantyPolicy && (
        <PolicyCard
          policyKey="warrantyPolicy"
          title="Warranty"
          description="How long the machines sold with a plan are under warranty, counted from the installation day."
          fields={[{ key: 'years', label: 'Warranty period', type: 'int', suffix: 'years' }]}
          value={policies.warrantyPolicy}
          canEdit={canEdit('warrantyPolicy')}
        />
      )}
      {policies.instalmentPolicy && (
        <PolicyCard
          policyKey="instalmentPolicy"
          title="Payment in instalments"
          description="A plan paid in instalments: the first payment when the contract is signed, then equal payments. Applies to new quotes and contracts."
          fields={[
            { key: 'count', label: 'Number of payments (2 to 24)', type: 'int' },
            { key: 'firstPercent', label: 'First payment', type: 'percent', suffix: '%' },
            { key: 'intervalMonths', label: 'Months between payments', type: 'int', suffix: 'months' },
            { key: 'issueDaysBefore', label: 'Invoice each payment', type: 'int', suffix: 'days before it is due' },
          ]}
          value={policies.instalmentPolicy}
          canEdit={canEdit('instalmentPolicy')}
        />
      )}
      <PolicyCard
        policyKey="repairBillingPolicy"
        title="Repair billing policy"
        description="How repair quotes are deposited and billed."
        fields={repairBillingFields}
        value={policies.repairBillingPolicy}
        canEdit={canEdit('repairBillingPolicy')}
      />
      <PolicyCard
        policyKey="complimentaryExtraVisitPolicy"
        title="Complimentary extra visit policy"
        description="The free extra maintenance visit each pool gets per contract year."
        fields={extraVisitFields}
        value={policies.complimentaryExtraVisitPolicy}
        canEdit={canEdit('complimentaryExtraVisitPolicy')}
      />
      <ChemicalAllowancePolicyCard value={policies.chemicalAllowancePolicy} canEdit={canEdit('chemicalAllowancePolicy')} />
      <PolicyCard
        policyKey="commercialPoolCorrectionPolicy"
        title="Pool correction review policy"
        description="Which pool-detail changes need office review before they're saved."
        fields={poolCorrectionFields}
        value={policies.commercialPoolCorrectionPolicy}
        canEdit={canEdit('commercialPoolCorrectionPolicy')}
      />
      <PolicyCard
        policyKey="reportFlagPolicy"
        title="Visit report flags"
        description="Automatic flags shown on the Visit reports screen."
        fields={reportFlagFields}
        value={policies.reportFlagPolicy}
        canEdit={canEdit('reportFlagPolicy')}
      />
      <PolicyCard
        policyKey="quoteDefaults"
        title="Quote defaults"
        fields={quoteDefaultsFields}
        value={policies.quoteDefaults}
        canEdit={canEdit('quoteDefaults')}
      />
      <PolicyCard
        policyKey="invoiceDefaults"
        title="Invoice defaults"
        fields={invoiceDefaultsFields}
        value={policies.invoiceDefaults}
        canEdit={canEdit('invoiceDefaults')}
      />
      <PolicyCard
        policyKey="contractDefaults"
        title="Contract defaults"
        fields={contractDefaultsFields}
        value={policies.contractDefaults}
        canEdit={canEdit('contractDefaults')}
      />

      <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6">
        <h3 className="font-semibold text-base text-[#101828] mb-1">Labour rate</h3>
        <p className="text-sm text-[#6B6D75]">Set on the <Link to="/admin/settings-prices" className="text-[#1668D6] hover:underline">Prices and services</Link> page.</p>
      </div>
    </div>
  );
}
