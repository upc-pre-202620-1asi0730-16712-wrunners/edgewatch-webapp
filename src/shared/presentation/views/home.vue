<script setup lang="js">
import {computed, onMounted} from "vue";
import {useRouter} from "vue-router";
import {useI18n} from "vue-i18n";
import useIamStore from "@/iam/application/iam.store.js";
import useProcessMonitoringStore from "@/process-monitoring/application/process-monitoring.store.js";
import useFaultDiagnosisStore from "@/fault-diagnosis/application/fault-diagnosis.store.js";
import useEquipmentStore from "@/equipment/application/equipment.store.js";
import useTraceabilityStore from "@/traceability/application/traceability.store.js";
import KpiCard from "@/shared/presentation/components/kpi-card.vue";
import SessionsPerDayChart from "@/shared/presentation/components/dashboard/sessions-per-day-chart.vue";
import FaultCasesByParameterChart from "@/shared/presentation/components/dashboard/fault-cases-by-parameter-chart.vue";

/**
 * Home: operations dashboard for recuperation suppliers, component panel for asset owners, welcome message for visitors.
 */
const {t} = useI18n();
const router = useRouter();
const iam = useIamStore();
const monitoring = useProcessMonitoringStore();
const faults = useFaultDiagnosisStore();
const equipment = useEquipmentStore();
const traceability = useTraceabilityStore();

const DAYS = 14;
const since = computed(() => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (DAYS - 1)); return d; });
const recentSessions = computed(() => monitoring.sessions.filter(s => new Date(s.startedAt) >= since.value));
const abortedShare = computed(() => {
    const ended = recentSessions.value.filter(s => s.status !== "active");
    return ended.length ? Math.round(ended.filter(s => s.status === "aborted").length / ended.length * 100) : 0;
});
const recuperationsInProgress = computed(() => traceability.recuperations.filter(r => r.status === "IN_PROGRESS").length);
const plantIsEmpty = computed(() => equipment.hvofSystemsLoaded && equipment.hvofSystems.length === 0);
const latestOpenCases = computed(() => [...faults.openCases].sort((a, b) => b.epochMillis - a.epochMillis).slice(0, 5));
const formatDate = (d) => new Date(d).toLocaleString("es-PE", {dateStyle: "short", timeStyle: "short"});

/** Asset owner panel (US39): components of every linked customer grouped by customer/supplier. */
const componentsByStatus = (status) => traceability.components.filter(c => c.status === status).length;
const suppliers = computed(() => {
    const groups = new Map();
    traceability.components.forEach(c => {
        const key = `${c.supplierOrganizationId}/${c.customerId}`;
        const g = groups.get(key) ?? {customer: c.customerLegalName ?? `#${c.customerId}`, total: 0, inService: 0, returned: 0};
        g.total++; if (c.status === "IN_SERVICE") g.inService++; if (c.status === "RETURNED") g.returned++;
        groups.set(key, g);
    });
    return [...groups.values()];
});

onMounted(() => {
    if (iam.isAssetOwner) { traceability.fetchComponents(); return; }
    if (!iam.isSupplier) return;
    monitoring.fetchSessions();
    faults.fetchFaultCases();
    equipment.fetchAll();
    traceability.fetchAll();
});
</script>

<template>
  <section class="p-4 md:p-5">
    <template v-if="iam.isSupplier">
      <div class="flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
        <div>
          <h1 class="m-0 text-3xl font-bold text-color">{{ t('dashboard.title') }}</h1>
          <p class="m-0 text-color-secondary">{{ t('dashboard.subtitle', {days: DAYS}) }}</p>
        </div>
        <pv-button :label="t('spray-sessions.start')" icon="pi pi-play" @click="router.push({name: 'process-monitoring-session-start'})"/>
      </div>

      <pv-card v-if="plantIsEmpty" class="mb-3 empty-plant">
        <template #content>
          <div class="flex flex-wrap align-items-center gap-3">
            <span class="empty-icon flex align-items-center justify-content-center border-circle"><i class="pi pi-bolt"></i></span>
            <div class="flex-grow-1">
              <h2 class="m-0 text-xl">{{ t('dashboard.empty-title') }}</h2>
              <p class="m-0 text-color-secondary">{{ t('dashboard.empty-description') }}</p>
            </div>
            <pv-button :label="t('dashboard.empty-action')" icon="pi pi-bolt" @click="router.push({name: 'quick-start'})"/>
          </div>
        </template>
      </pv-card>

      <div class="grid mb-2">
        <div class="col-12 sm:col-6 lg:col-3"><kpi-card :label="t('dashboard.active-sessions')" :value="monitoring.activeSessions.length" icon="pi pi-play-circle" severity="info"/></div>
        <div class="col-12 sm:col-6 lg:col-3"><kpi-card :label="t('dashboard.open-fault-cases')" :value="faults.openCasesCount" icon="pi pi-exclamation-triangle" :severity="faults.openCasesCount ? 'danger' : 'success'"/></div>
        <div class="col-12 sm:col-6 lg:col-3"><kpi-card :label="t('dashboard.recent-sessions')" :value="recentSessions.length" icon="pi pi-history" :hint="t('dashboard.aborted-share', {percent: abortedShare})" severity="primary"/></div>
        <div class="col-12 sm:col-6 lg:col-3"><kpi-card :label="t('dashboard.recuperations-in-progress')" :value="recuperationsInProgress" icon="pi pi-wrench" :hint="t('dashboard.active-systems', {count: equipment.activeHvofSystems.length})" severity="warn"/></div>
      </div>

      <div class="grid">
        <div class="col-12 lg:col-7">
          <pv-card>
            <template #title><span class="text-base">{{ t('dashboard.sessions-per-day') }}</span></template>
            <template #content><sessions-per-day-chart :sessions="recentSessions" :days="DAYS"/></template>
          </pv-card>
        </div>
        <div class="col-12 lg:col-5">
          <pv-card>
            <template #title><span class="text-base">{{ t('dashboard.fault-cases-by-parameter') }}</span></template>
            <template #content><fault-cases-by-parameter-chart :fault-cases="faults.faultCases"/></template>
          </pv-card>
        </div>
      </div>

      <pv-card class="mt-3">
        <template #title>
          <div class="flex align-items-center justify-content-between">
            <span class="text-base">{{ t('dashboard.latest-open-cases') }}</span>
            <pv-button :label="t('dashboard.see-all')" link @click="router.push({name: 'fault-diagnosis-cases'})"/>
          </div>
        </template>
        <template #content>
          <pv-data-table :value="latestOpenCases" size="small">
            <template #empty>{{ t('dashboard.no-open-cases') }}</template>
            <pv-column :header="t('fault-cases.detected-at')"><template #body="{ data }">{{ formatDate(data.detectedAt) }}</template></pv-column>
            <pv-column :header="t('fault-cases.session')"><template #body="{ data }">#{{ data.spraySessionId }}</template></pv-column>
            <pv-column :header="t('fault-cases.parameter')"><template #body="{ data }">{{ t('session-detail.parameter.' + data.parameter, data.parameter) }}</template></pv-column>
            <pv-column :header="t('fault-cases.band')"><template #body="{ data }"><pv-tag :value="t('session-detail.band.' + data.band)" :severity="data.band === 'shutdown' ? 'danger' : 'warn'"/></template></pv-column>
            <pv-column field="recommendedAction" :header="t('fault-cases.recommended-action')"/>
          </pv-data-table>
        </template>
      </pv-card>
    </template>

    <template v-else-if="iam.isAssetOwner">
      <div class="flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
        <div>
          <h1 class="m-0 text-3xl font-bold text-color">{{ t('dashboard.asset-owner-title') }}</h1>
          <p class="m-0 text-color-secondary">{{ t('dashboard.asset-owner-subtitle') }}</p>
        </div>
        <pv-button :label="t('option.pcr-compliance')" icon="pi pi-chart-bar" @click="router.push({name: 'reporting-pcr-compliance'})"/>
      </div>
      <div class="grid">
        <div class="col-6 lg:col-3"><kpi-card :label="t('dashboard.kpi-components')" :value="traceability.components.length" icon="pi pi-box"/></div>
        <div class="col-6 lg:col-3"><kpi-card :label="t('dashboard.kpi-in-service')" :value="componentsByStatus('IN_SERVICE')" icon="pi pi-check-circle"/></div>
        <div class="col-6 lg:col-3"><kpi-card :label="t('dashboard.kpi-in-recuperation')" :value="componentsByStatus('IN_RECUPERATION') + componentsByStatus('RECEIVED')" icon="pi pi-wrench"/></div>
        <div class="col-6 lg:col-3"><kpi-card :label="t('dashboard.kpi-returned')" :value="componentsByStatus('RETURNED')" icon="pi pi-undo"/></div>
      </div>
      <pv-card class="mt-2">
        <template #title>{{ t('dashboard.suppliers') }}</template>
        <template #content>
          <p v-if="!suppliers.length" class="m-0 text-color-secondary">{{ t('dashboard.no-suppliers') }}</p>
          <pv-data-table v-else :value="suppliers" size="small">
            <pv-column field="customer" :header="t('components.customer')"/>
            <pv-column field="total" :header="t('dashboard.kpi-components')"/>
            <pv-column field="inService" :header="t('dashboard.kpi-in-service')"/>
            <pv-column field="returned" :header="t('dashboard.kpi-returned')"/>
            <pv-column style="width: 4rem"><template #body><pv-button icon="pi pi-box" text rounded @click="router.push({name: 'traceability-components'})"/></template></pv-column>
          </pv-data-table>
        </template>
      </pv-card>
    </template>

    <div v-else class="pt-4 flex flex-column gap-3">
      <h1 class="text-4xl font-bold text-color">{{ t('home.title') }}</h1>
      <p class="m-0 line-height-3 text-color-secondary">{{ t('home.content') }}</p>
    </div>
  </section>
</template>

<style scoped>
.empty-plant { border-left: 5px solid var(--edgewatch-orange); background: var(--edgewatch-orange-soft); }
.empty-icon { width: 3rem; height: 3rem; background: var(--edgewatch-orange); color: #fff; font-size: 1.3rem; }
</style>
