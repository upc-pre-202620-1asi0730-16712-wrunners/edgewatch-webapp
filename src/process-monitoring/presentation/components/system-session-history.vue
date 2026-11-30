<script setup lang="js">
import {onMounted, reactive, ref, watch} from "vue";
import {useRouter} from "vue-router";
import {useI18n} from "vue-i18n";
import useProcessMonitoringStore from "@/process-monitoring/application/process-monitoring.store.js";

/**
 * US24: history of the spray sessions of one HVOF system, filtered by period on the platform (GET /hvof-systems/{id}/spray-sessions?from=&to=).
 */
const props = defineProps({hvofSystemId: {type: Number, required: true}});
const {t} = useI18n();
const router = useRouter();
const store = useProcessMonitoringStore();
const filters = reactive({from: null, to: null});
const sessions = ref([]);
const loading = ref(false);

const endOfDay = (d) => { const end = new Date(d); end.setHours(23, 59, 59, 999); return end; };
const load = () => {
    loading.value = true;
    return store.fetchSessionsByHvofSystem(props.hvofSystemId, filters.from ? filters.from.toISOString() : null, filters.to ? endOfDay(filters.to).toISOString() : null)
        .then(list => { sessions.value = list; }).finally(() => { loading.value = false; });
};
watch(filters, load);
watch(() => props.hvofSystemId, load);

const formatDate = (d) => d ? new Date(d).toLocaleString("es-PE", {dateStyle: "short", timeStyle: "short"}) : "–";
const statusSeverity = (status) => ({active: "info", completed: "success", aborted: "danger", interrupted: "warn"}[status] ?? "secondary");
const openSession = (id) => router.push({name: "process-monitoring-session-detail", params: {id}});
onMounted(load);
</script>

<template>
  <div class="flex flex-column gap-3">
    <div class="flex flex-wrap align-items-center gap-2">
      <pv-date-picker v-model="filters.from" date-format="yy-mm-dd" show-icon :placeholder="t('spray-sessions.filter-from')" class="w-11rem"/>
      <pv-date-picker v-model="filters.to" date-format="yy-mm-dd" show-icon :placeholder="t('spray-sessions.filter-to')" class="w-11rem"/>
      <pv-button :label="t('spray-sessions.clear-filters')" icon="pi pi-filter-slash" text @click="filters.from = null; filters.to = null"/>
    </div>
    <pv-data-table :value="sessions" :loading="loading" paginator :rows="10" striped-rows size="small">
      <template #empty>{{ t('spray-sessions.empty') }}</template>
      <pv-column field="id" :header="t('spray-sessions.id')" style="width: 5rem"/>
      <pv-column :header="t('spray-sessions.started-at')"><template #body="{ data }">{{ formatDate(data.startedAt) }}</template></pv-column>
      <pv-column :header="t('session-history.ended-at')"><template #body="{ data }">{{ formatDate(data.endedAt) }}</template></pv-column>
      <pv-column :header="t('spray-sessions.recuperation')"><template #body="{ data }">#{{ data.recuperationId }}</template></pv-column>
      <pv-column :header="t('spray-sessions.recipe')"><template #body="{ data }">{{ data.recipeNumber }}</template></pv-column>
      <pv-column :header="t('spray-sessions.status')">
        <template #body="{ data }"><pv-tag :value="t('spray-sessions.status-option.' + data.status)" :severity="statusSeverity(data.status)"/></template>
      </pv-column>
      <pv-column style="width: 4rem"><template #body="{ data }"><pv-button icon="pi pi-chart-line" text rounded v-tooltip.top="t('spray-sessions.open')" @click="openSession(data.id)"/></template></pv-column>
    </pv-data-table>
  </div>
</template>
