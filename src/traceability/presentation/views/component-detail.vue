<script setup lang="js">
import {computed, onMounted, ref, watch} from "vue";
import {useRoute, useRouter} from "vue-router";
import {useI18n} from "vue-i18n";
import useTraceabilityStore from "@/traceability/application/traceability.store.js";
import useIamStore from "@/iam/application/iam.store.js";
import {ROLE} from "@/iam/domain/model/role.entity.js";
import FieldReturnDialog from "@/traceability/presentation/components/field-return-dialog.vue";

/**
 * Component detail (US17, US39–US41): data of the component, its recuperations with the linked spray sessions, the returns from the field
 * with their PCR outcome and the quality certificates issued for it. Shared by the supplier and the linked asset owner.
 */
const {t} = useI18n();
const route = useRoute();
const router = useRouter();
const store = useTraceabilityStore();
const iam = useIamStore();

const componentId = computed(() => parseInt(route.params.id));
const history = computed(() => store.componentHistory);
const component = computed(() => history.value?.component ?? null);
const certificates = computed(() => store.componentCertificates);
const canRegisterReturn = computed(() => component.value?.status === "IN_SERVICE" && iam.hasRole(ROLE.ORG_ADMIN, ROLE.RELIABILITY_ENGINEER, ROLE.QUALITY_ENGINEER, ROLE.OPERATIONS_SUPERVISOR));
const canEdit = computed(() => iam.isSupplier && iam.hasRole(ROLE.ORG_ADMIN, ROLE.OPERATIONS_SUPERVISOR, ROLE.HVOF_OPERATOR, ROLE.QUALITY_ENGINEER));
const lastDelivered = computed(() => (history.value?.recuperations ?? []).find(r => r.status === "DELIVERED"));
const returnVisible = ref(false);
const message = ref(null);

const statusSeverity = (status) => ({RECEIVED: "info", IN_RECUPERATION: "warn", IN_SERVICE: "success", RETURNED: "secondary", SCRAPPED: "danger"}[status] ?? "secondary");
const recuperationSeverity = (status) => ({RECEIVED: "info", IN_PROGRESS: "warn", COMPLETED: "success", DELIVERED: "success", REWORK: "danger"}[status] ?? "secondary");
const outcomeSeverity = (outcome) => ({ACHIEVED: "success", PREMATURE_FAILURE: "danger", NOT_EVALUABLE: "secondary"}[outcome]);
const formatDate = (d) => d ? new Date(d.length === 10 ? d + "T12:00:00" : d).toLocaleDateString("es-PE", {dateStyle: "medium"}) : "–";
const openSession = (id) => router.push({name: "process-monitoring-session-detail", params: {id}});

const load = () => Promise.all([store.fetchComponentHistory(componentId.value), store.fetchComponentCertificates(componentId.value)]);
const registerReturn = (data) => store.registerFieldReturn(componentId.value, data).then(created => {
    if (created) { message.value = {severity: created.isPrematureFailure ? "warn" : "success", text: t("field-returns.registered." + created.outcome, {hours: created.serviceLifeHours, target: created.pcrTargetHours})}; load(); }
    else message.value = {severity: "error", text: store.lastError ?? t("errors.occurred")};
});

watch(componentId, load);
onMounted(load);
</script>

<template>
  <section class="p-4 md:p-5">
    <pv-button :label="t('common.back')" icon="pi pi-arrow-left" text @click="router.push({name: 'traceability-components'})"/>
    <pv-message v-if="store.lastError && !history" severity="error" class="mt-2">{{ store.lastError }}</pv-message>
    <template v-if="component">
      <div class="flex align-items-center justify-content-between flex-wrap gap-2 mt-2 mb-3">
        <div>
          <h1 class="m-0 text-3xl font-bold text-color">{{ component.serialNumber }}</h1>
          <p class="m-0 text-color-secondary">{{ t('component.type-option.' + component.componentType) }} · {{ component.partNumber }} · {{ component.machine }}</p>
        </div>
        <div class="flex gap-2">
          <pv-button v-if="canRegisterReturn" :label="t('field-returns.register')" icon="pi pi-undo" @click="returnVisible = true"/>
          <pv-button v-if="canEdit" :label="t('common.edit')" icon="pi pi-pencil" outlined @click="router.push({name: 'traceability-component-edit', params: {id: component.id}})"/>
        </div>
      </div>
      <div class="flex flex-wrap gap-2 mb-3">
        <pv-tag :value="t('component.status-option.' + component.status)" :severity="statusSeverity(component.status)"/>
        <pv-chip :label="t('components.pcr-target-hours') + ': ' + component.pcrTargetHours" icon="pi pi-clock"/>
        <pv-chip v-if="component.customerLegalName" :label="component.customerLegalName + (component.customerRuc ? ' · RUC ' + component.customerRuc : '')" icon="pi pi-building"/>
        <pv-chip v-if="lastDelivered" :label="t('component-detail.last-delivery', {wo: lastDelivered.workOrderNumber, hourmeter: lastDelivered.hourmeterAtEntry})" icon="pi pi-truck"/>
      </div>
      <pv-message v-if="message" :severity="message.severity" class="mb-3" closable @close="message = null">{{ message.text }}</pv-message>

      <pv-tabs value="history">
        <pv-tab-list>
          <pv-tab value="history">{{ t('component-detail.tab-history') }}</pv-tab>
          <pv-tab value="returns">{{ t('component-detail.tab-returns') }} ({{ history.fieldReturns.length }})</pv-tab>
          <pv-tab value="certificates">{{ t('component-detail.tab-certificates') }} ({{ certificates.length }})</pv-tab>
        </pv-tab-list>
        <pv-tab-panels>
          <pv-tab-panel value="history">
            <pv-data-table :value="history.recuperations" striped-rows>
              <template #empty>{{ t('component-detail.no-recuperations') }}</template>
              <pv-column field="workOrderNumber" :header="t('recuperations.work-order')"/>
              <pv-column field="manufacturingOrderNumber" :header="t('recuperations.manufacturing-order')"/>
              <pv-column :header="t('recuperations.received-at')"><template #body="{ data }">{{ formatDate(data.receivedAt) }}</template></pv-column>
              <pv-column :header="t('component-detail.completed-at')"><template #body="{ data }">{{ formatDate(data.completedAt) }}</template></pv-column>
              <pv-column field="hourmeterAtEntry" :header="t('component-detail.hourmeter-at-entry')"/>
              <pv-column :header="t('recuperations.status')"><template #body="{ data }"><pv-tag :value="t('recuperation.status-option.' + data.status)" :severity="recuperationSeverity(data.status)"/></template></pv-column>
              <pv-column :header="t('component-detail.sessions')">
                <template #body="{ data }">
                  <span v-if="!data.linkedSessions?.length" class="text-color-secondary">–</span>
                  <pv-button v-for="s in data.linkedSessions" :key="s.sessionId" :label="'#' + s.sessionId" link class="p-0 mr-2" :disabled="!iam.isSupplier" @click="openSession(s.sessionId)"/>
                </template>
              </pv-column>
            </pv-data-table>
          </pv-tab-panel>
          <pv-tab-panel value="returns">
            <pv-data-table :value="history.fieldReturns" striped-rows>
              <template #empty>{{ t('field-returns.empty') }}</template>
              <pv-column :header="t('field-returns.returned-at')"><template #body="{ data }">{{ formatDate(data.returnedAt) }}</template></pv-column>
              <pv-column field="hourmeterAtDelivery" :header="t('field-returns.hourmeter-at-delivery')"/>
              <pv-column field="hourmeterAtReturn" :header="t('field-returns.hourmeter-at-return')"/>
              <pv-column :header="t('field-returns.service-life')"><template #body="{ data }">{{ data.serviceLifeHours }} h <small class="text-color-secondary">/ {{ data.pcrTargetHours }} h</small></template></pv-column>
              <pv-column :header="t('field-returns.outcome')"><template #body="{ data }"><pv-tag :value="t('field-returns.outcome-option.' + data.outcome)" :severity="outcomeSeverity(data.outcome)"/></template></pv-column>
              <pv-column field="reason" :header="t('field-returns.reason')"/>
              <pv-column :header="t('field-returns.origin-sessions')">
                <template #body="{ data }">
                  <span v-if="!data.originSpraySessionIds.length" class="text-color-secondary">–</span>
                  <pv-button v-for="id in data.originSpraySessionIds" :key="id" :label="'#' + id" link class="p-0 mr-2" :disabled="!iam.isSupplier" @click="openSession(id)"/>
                </template>
              </pv-column>
            </pv-data-table>
          </pv-tab-panel>
          <pv-tab-panel value="certificates">
            <pv-data-table :value="certificates" striped-rows>
              <template #empty>{{ t('component-detail.no-certificates') }}</template>
              <pv-column field="fileName" :header="t('reports.file')"/>
              <pv-column :header="t('recuperations.work-order')"><template #body="{ data }">{{ history.recuperations.find(r => r.id === data.subjectId)?.workOrderNumber ?? '#' + data.subjectId }}</template></pv-column>
              <pv-column :header="t('component-detail.issued-at')"><template #body="{ data }">{{ formatDate(data.generatedAt) }}</template></pv-column>
            </pv-data-table>
          </pv-tab-panel>
        </pv-tab-panels>
      </pv-tabs>
      <field-return-dialog v-model:visible="returnVisible" :hourmeter-at-delivery="lastDelivered?.hourmeterAtEntry ?? 0" :pcr-target-hours="component.pcrTargetHours" @confirm="registerReturn"/>
    </template>
  </section>
</template>

<style scoped>
</style>
