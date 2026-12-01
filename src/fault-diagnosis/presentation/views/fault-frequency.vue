<script setup lang="js">
import {computed, onMounted, reactive, watch} from "vue";
import {useRouter} from "vue-router";
import {useI18n} from "vue-i18n";
import useFaultDiagnosisStore from "@/fault-diagnosis/application/fault-diagnosis.store.js";
import useEquipmentStore from "@/equipment/application/equipment.store.js";
import {downloadCsv, toCsv} from "@/shared/infrastructure/csv-exporter.js";

/**
 * US38: fault frequency by HVOF system, parameter and band within a period, to prioritize interventions; CSV export (US37).
 */
const {t} = useI18n();
const router = useRouter();
const store = useFaultDiagnosisStore();
const equipment = useEquipmentStore();

const defaultFrom = () => { const d = new Date(); d.setDate(d.getDate() - 30); d.setHours(0, 0, 0, 0); return d; };
const filters = reactive({from: defaultFrom(), to: null, hvofSystemId: null});
const systemOptions = computed(() => equipment.hvofSystems.map(s => ({value: s.id, label: s.code})));
const endOfDay = (d) => { const end = new Date(d); end.setHours(23, 59, 59, 999); return end; };
const load = () => store.fetchFaultFrequency({
    ...(filters.from ? {from: filters.from.getTime()} : {}),
    ...(filters.to ? {to: endOfDay(filters.to).getTime()} : {}),
    ...(filters.hvofSystemId ? {hvofSystemId: filters.hvofSystemId} : {})
});
watch(filters, load);

const systemCode = (id) => equipment.getHvofSystemById(id)?.code ?? `#${id}`;
const parameterName = (p) => t("session-detail.parameter." + p);
const formatDate = (ms) => ms ? new Date(ms).toLocaleString("es-PE", {dateStyle: "short", timeStyle: "short"}) : "–";
const top = computed(() => store.faultFrequency.slice(0, 10));
const chartData = computed(() => ({
    labels: top.value.map(e => `${systemCode(e.hvofSystemId)} · ${parameterName(e.parameter)} (${t("session-detail.band." + e.band)})`),
    datasets: [
        {label: t("fault-frequency.cases"), backgroundColor: "#e65100", data: top.value.map(e => e.cases)},
        {label: t("fault-frequency.recurring"), backgroundColor: "#b71c1c", data: top.value.map(e => e.recurringCases)}
    ]
}));
const chartOptions = {indexAxis: "y", responsive: true, maintainAspectRatio: false, scales: {x: {beginAtZero: true, ticks: {precision: 0}}}};
const openCases = (e) => router.push({name: "fault-diagnosis-cases", query: {hvofSystemId: e.hvofSystemId, parameter: e.parameter}});
const exportCsv = () => downloadCsv("fault-frequency.csv", toCsv(store.faultFrequency, [
    {header: t("fault-cases.system"), value: e => systemCode(e.hvofSystemId)}, {header: t("fault-cases.parameter"), key: "parameter"}, {header: t("fault-cases.band"), key: "band"},
    {header: t("fault-frequency.cases"), key: "cases"}, {header: t("fault-frequency.open"), key: "openCases"}, {header: t("fault-frequency.recurring"), key: "recurringCases"},
    {header: t("fault-frequency.first"), value: e => formatDate(e.firstEpochMillis)}, {header: t("fault-frequency.last"), value: e => formatDate(e.lastEpochMillis)}
]));

onMounted(() => { equipment.fetchHvofSystems(); load(); });
</script>

<template>
  <section class="p-4 md:p-5">
    <div class="flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
      <div>
        <h1 class="m-0 text-3xl font-bold text-color">{{ t('fault-frequency.title') }}</h1>
        <p class="m-0 text-color-secondary">{{ t('fault-frequency.subtitle') }}</p>
      </div>
      <div class="flex gap-2">
        <pv-button :label="t('fault-frequency.export')" icon="pi pi-download" outlined :disabled="!store.faultFrequency.length" @click="exportCsv"/>
        <pv-button :label="t('fault-cases.title')" icon="pi pi-list" text @click="router.push({name: 'fault-diagnosis-cases'})"/>
      </div>
    </div>
    <div class="flex flex-wrap align-items-center gap-2 mb-3">
      <pv-select v-model="filters.hvofSystemId" :options="systemOptions" option-label="label" option-value="value" show-clear :placeholder="t('spray-sessions.filter-system')" class="w-12rem"/>
      <pv-date-picker v-model="filters.from" date-format="yy-mm-dd" show-icon :placeholder="t('spray-sessions.filter-from')" class="w-11rem"/>
      <pv-date-picker v-model="filters.to" date-format="yy-mm-dd" show-icon :placeholder="t('spray-sessions.filter-to')" class="w-11rem"/>
    </div>
    <pv-message v-if="store.error" severity="error" class="mb-3">{{ store.error }}</pv-message>

    <div class="grid">
      <div class="col-12 lg:col-7">
        <pv-data-table :value="store.faultFrequency" :loading="!store.faultFrequencyLoaded" paginator :rows="10" striped-rows>
          <template #empty>{{ t('fault-frequency.empty') }}</template>
          <pv-column :header="t('fault-cases.system')"><template #body="{ data }">{{ systemCode(data.hvofSystemId) }}</template></pv-column>
          <pv-column :header="t('fault-cases.parameter')"><template #body="{ data }">{{ parameterName(data.parameter) }}</template></pv-column>
          <pv-column :header="t('fault-cases.band')"><template #body="{ data }"><pv-tag :value="t('session-detail.band.' + data.band)" :severity="data.band === 'shutdown' ? 'danger' : 'warn'"/></template></pv-column>
          <pv-column field="cases" :header="t('fault-frequency.cases')" sortable/>
          <pv-column field="openCases" :header="t('fault-frequency.open')"/>
          <pv-column :header="t('fault-frequency.recurring')"><template #body="{ data }"><pv-tag v-if="data.recurringCases" :value="String(data.recurringCases)" severity="danger"/><span v-else>0</span></template></pv-column>
          <pv-column :header="t('fault-frequency.last')"><template #body="{ data }">{{ formatDate(data.lastEpochMillis) }}</template></pv-column>
          <pv-column style="width: 4rem"><template #body="{ data }"><pv-button icon="pi pi-list" text rounded v-tooltip.top="t('fault-frequency.see-cases')" @click="openCases(data)"/></template></pv-column>
        </pv-data-table>
      </div>
      <div class="col-12 lg:col-5">
        <pv-card>
          <template #title>{{ t('fault-frequency.chart') }}</template>
          <template #content><div style="height: 22rem"><pv-chart type="bar" :data="chartData" :options="chartOptions" style="height: 100%"/></div></template>
        </pv-card>
      </div>
    </div>
  </section>
</template>

<style scoped>
</style>
