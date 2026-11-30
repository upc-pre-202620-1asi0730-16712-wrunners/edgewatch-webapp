<script setup lang="js">
import {computed, onMounted, reactive, watch} from "vue";
import {useRoute, useRouter} from "vue-router";
import {useI18n} from "vue-i18n";
import useNotificationsStore from "@/notifications/application/notifications.store.js";
import {ALERT_SEVERITIES, ALERT_STATUSES} from "@/notifications/domain/model/alert.entity.js";

/**
 * Alerts addressed to the roles of the signed-in user, with status and severity filters and the attend action (US34).
 */
const {t} = useI18n();
const route = useRoute();
const router = useRouter();
const store = useNotificationsStore();

const filters = reactive({status: "GENERATED", severity: null});
const statusOptions = computed(() => [{value: null, label: t("alerts.all-statuses")}, ...ALERT_STATUSES.map(value => ({value, label: t("alerts.status-option." + value)}))]);
const severityOptions = computed(() => [{value: null, label: t("alerts.all-severities")}, ...ALERT_SEVERITIES.map(value => ({value, label: t("alerts.severity-option." + value)}))]);
const highlighted = computed(() => route.query.id ? parseInt(route.query.id) : null);

const load = () => store.fetchAlerts({...(filters.status ? {status: filters.status} : {}), ...(filters.severity ? {severity: filters.severity} : {})});
watch(filters, load);

const formatDate = (d) => d ? new Date(d).toLocaleString("es-PE", {dateStyle: "short", timeStyle: "short"}) : "–";
const rowClass = (alert) => alert.id === highlighted.value ? "bg-yellow-50" : "";
const openSource = (alert) => {
    if (alert.sourceType === "SPRAY_SESSION") return router.push({name: "process-monitoring-session-detail", params: {id: alert.sourceId}});
    if (alert.sourceType === "COMPONENT") return router.push({name: "traceability-component-detail", params: {id: alert.sourceId}});
    if (alert.sourceType === "HVOF_SYSTEM") return router.push({name: "equipment-hvof-system-detail", params: {id: alert.sourceId}});
};
const attend = (alert) => store.attendAlert(alert.id).then(() => filters.status === "GENERATED" && load());

onMounted(load);
</script>

<template>
  <section class="p-4 md:p-5">
    <div class="flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
      <h1 class="m-0 text-3xl font-bold text-color">{{ t('alerts.title') }}</h1>
      <pv-button :label="t('alerts.preferences')" icon="pi pi-sliders-h" outlined @click="router.push({name: 'notifications-preferences'})"/>
    </div>
    <div class="flex flex-wrap align-items-center gap-2 mb-3">
      <pv-select v-model="filters.status" :options="statusOptions" option-label="label" option-value="value" class="w-12rem"/>
      <pv-select v-model="filters.severity" :options="severityOptions" option-label="label" option-value="value" class="w-12rem"/>
      <pv-button icon="pi pi-refresh" text rounded v-tooltip.top="t('fault-cases.refresh')" @click="load"/>
    </div>
    <pv-message v-if="store.error" severity="error" class="mb-3">{{ store.error }}</pv-message>

    <pv-data-table :value="store.alerts" :loading="!store.alertsLoaded" paginator :rows="10" striped-rows :row-class="rowClass">
      <template #empty>{{ t('alerts.empty') }}</template>
      <pv-column :header="t('alerts.generated-at')" sortable field="generatedAt"><template #body="{ data }">{{ formatDate(data.generatedAt) }}</template></pv-column>
      <pv-column :header="t('alerts.severity')">
        <template #body="{ data }"><pv-tag :value="t('alerts.severity-option.' + data.severity)" :severity="data.isCritical ? 'danger' : 'warn'"/></template>
      </pv-column>
      <pv-column :header="t('alerts.type')"><template #body="{ data }">{{ t('alerts.type-option.' + data.type) }}</template></pv-column>
      <pv-column field="title" :header="t('alerts.alert')">
        <template #body="{ data }">
          <div class="font-medium">{{ data.title }}</div>
          <small class="text-color-secondary">{{ data.message }}</small>
        </template>
      </pv-column>
      <pv-column :header="t('alerts.source')">
        <template #body="{ data }"><pv-button :label="t('alerts.source-option.' + data.sourceType) + ' #' + data.sourceId" link class="p-0" @click="openSource(data)"/></template>
      </pv-column>
      <pv-column :header="t('alerts.email')"><template #body="{ data }">{{ t('alerts.email-option.' + data.emailDelivery) }}</template></pv-column>
      <pv-column :header="t('alerts.status')">
        <template #body="{ data }">
          <pv-tag :value="t('alerts.status-option.' + data.status)" :severity="data.isPending ? 'warn' : 'success'"/>
          <div v-if="data.attendedAt" class="text-xs text-color-secondary mt-1">{{ formatDate(data.attendedAt) }}</div>
        </template>
      </pv-column>
      <pv-column :header="t('common.actions')" style="width: 5rem">
        <template #body="{ data }"><pv-button v-if="data.isPending" icon="pi pi-check" text rounded severity="success" v-tooltip.top="t('alerts.attend')" @click="attend(data)"/></template>
      </pv-column>
    </pv-data-table>
  </section>
</template>

<style scoped>
</style>
