<script setup lang="js">
import {computed, onMounted, reactive, watch} from "vue";
import {useI18n} from "vue-i18n";
import useReportingStore from "@/reporting/application/reporting.store.js";
import {PCR_COMPLIANCE_GROUPINGS} from "@/reporting/domain/model/pcr-compliance-entry.entity.js";
import {downloadCsv, toCsv} from "@/shared/infrastructure/csv-exporter.js";

/**
 * PCR compliance report (US42): compliance rate of the returned components grouped by supplier, machine model or component type, with CSV export (US37).
 */
const {t} = useI18n();
const store = useReportingStore();
const filters = reactive({groupBy: "SUPPLIER", from: null, to: null});
const groupOptions = computed(() => PCR_COMPLIANCE_GROUPINGS.map(value => ({value, label: t("pcr-compliance.group-option." + value)})));
const toIsoDate = (d) => d ? new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().substring(0, 10) : null;
const load = () => store.fetchPcrCompliance({groupBy: filters.groupBy, ...(filters.from ? {from: toIsoDate(filters.from)} : {}), ...(filters.to ? {to: toIsoDate(filters.to)} : {})});
watch(filters, load);

const chartData = computed(() => ({
    labels: store.pcrCompliance.map(e => e.groupLabel),
    datasets: [
        {label: t("pcr-compliance.achieved"), backgroundColor: "#2e7d32", data: store.pcrCompliance.map(e => e.achievedPcr)},
        {label: t("pcr-compliance.premature"), backgroundColor: "#c62828", data: store.pcrCompliance.map(e => e.prematureFailures)},
        {label: t("pcr-compliance.not-evaluable"), backgroundColor: "#9e9e9e", data: store.pcrCompliance.map(e => e.notEvaluable)}
    ]
}));
const chartOptions = {responsive: true, maintainAspectRatio: false, scales: {x: {stacked: true}, y: {stacked: true, beginAtZero: true, ticks: {precision: 0}}}};
const rateSeverity = (p) => p >= 80 ? "success" : p >= 50 ? "warn" : "danger";
const exportCsv = () => downloadCsv(`pcr-compliance-${filters.groupBy.toLowerCase()}.csv`, toCsv(store.pcrCompliance, [
    {key: "groupLabel", header: t("pcr-compliance.group-option." + filters.groupBy)}, {key: "totalReturned", header: t("pcr-compliance.returned")},
    {key: "achievedPcr", header: t("pcr-compliance.achieved")}, {key: "prematureFailures", header: t("pcr-compliance.premature")},
    {key: "notEvaluable", header: t("pcr-compliance.not-evaluable")}, {key: "compliancePercent", header: t("pcr-compliance.rate")},
    {key: "averageServiceLifeHours", header: t("pcr-compliance.average-life")}
]));

onMounted(load);
</script>

<template>
  <section class="p-4 md:p-5">
    <div class="flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
      <div>
        <h1 class="m-0 text-3xl font-bold text-color">{{ t('pcr-compliance.title') }}</h1>
        <p class="m-0 text-color-secondary">{{ t('pcr-compliance.subtitle') }}</p>
      </div>
      <pv-button :label="t('pcr-compliance.export')" icon="pi pi-download" outlined :disabled="!store.pcrCompliance.length" @click="exportCsv"/>
    </div>
    <div class="flex flex-wrap align-items-center gap-2 mb-3">
      <pv-select-button v-model="filters.groupBy" :options="groupOptions" option-label="label" option-value="value" :allow-empty="false"/>
      <pv-date-picker v-model="filters.from" date-format="yy-mm-dd" :placeholder="t('pcr-compliance.from')" show-icon class="w-12rem"/>
      <pv-date-picker v-model="filters.to" date-format="yy-mm-dd" :placeholder="t('pcr-compliance.to')" show-icon class="w-12rem"/>
    </div>
    <pv-message v-if="store.error" severity="error" class="mb-3">{{ store.error }}</pv-message>

    <div class="grid">
      <div class="col-12 lg:col-7">
        <pv-data-table :value="store.pcrCompliance" :loading="!store.pcrComplianceLoaded" striped-rows>
          <template #empty>{{ t('pcr-compliance.empty') }}</template>
          <pv-column field="groupLabel" :header="t('pcr-compliance.group-option.' + filters.groupBy)"/>
          <pv-column field="totalReturned" :header="t('pcr-compliance.returned')"/>
          <pv-column field="achievedPcr" :header="t('pcr-compliance.achieved')"/>
          <pv-column field="prematureFailures" :header="t('pcr-compliance.premature')"/>
          <pv-column :header="t('pcr-compliance.rate')">
            <template #body="{ data }"><pv-tag :value="data.compliancePercent + ' %'" :severity="rateSeverity(data.compliancePercent)"/></template>
          </pv-column>
          <pv-column :header="t('pcr-compliance.average-life')"><template #body="{ data }">{{ data.averageServiceLifeHours }} h</template></pv-column>
        </pv-data-table>
      </div>
      <div class="col-12 lg:col-5">
        <pv-card>
          <template #title>{{ t('pcr-compliance.chart') }}</template>
          <template #content><div style="height: 20rem"><pv-chart type="bar" :data="chartData" :options="chartOptions" style="height: 100%"/></div></template>
        </pv-card>
      </div>
    </div>
  </section>
</template>

<style scoped>
</style>
