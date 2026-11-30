<script setup lang="js">
import {computed, onMounted, ref, watch} from "vue";
import {useRoute, useRouter} from "vue-router";
import {useI18n} from "vue-i18n";
import useEquipmentStore from "@/equipment/application/equipment.store.js";
import useIamStore from "@/iam/application/iam.store.js";
import {ROLE} from "@/iam/domain/model/role.entity.js";
import {TAG_ROLES, parseTagFile} from "@/equipment/domain/model/controller-tag.entity.js";

/**
 * Tag file of a controller: import (CSV / JSON parsed in the browser), proposed mapping per tag and confirmation by the maintenance supervisor.
 */
const {t} = useI18n();
const route = useRoute();
const router = useRouter();
const store = useEquipmentStore();
const iam = useIamStore();

const systemId = computed(() => parseInt(route.params.id));
const controllerId = computed(() => parseInt(route.params.controllerId));
const system = computed(() => store.getHvofSystemById(systemId.value));
const controller = computed(() => store.getControllerById(controllerId.value));
const subsystems = computed(() => store.subsystemsOf(systemId.value));
const tags = computed(() => store.tagsOf(controllerId.value));
const canConfirm = computed(() => iam.hasRole(ROLE.ORG_ADMIN, ROLE.MAINTENANCE_SUPERVISOR));
const fileInput = ref(null);
const importing = ref(false);
const message = ref(null);

const roleOptions = TAG_ROLES.map(value => ({value, label: value}));
const subsystemOptions = computed(() => subsystems.value.map(s => ({value: s.id, label: `${s.alias} · ${t("subsystem.type-option." + s.subsystemType)}`})));
const parameterOptions = (tag) => (subsystems.value.find(s => s.id === tag.subsystemId)?.parameterNames ?? []).map(p => ({value: p, label: p}));
const proposedSubsystem = (tag) => tag.proposedSubsystemType ? subsystems.value.find(s => s.subsystemType === tag.proposedSubsystemType) : null;

/** Applies the proposal to the editable row: the first subsystem of the proposed type and the proposed parameter. */
const draftOf = (tag) => ({...tag, subsystemId: tag.subsystemId ?? proposedSubsystem(tag)?.id ?? null});
const drafts = ref({});
watch(tags, (list) => list.forEach(tag => { if (!drafts.value[tag.id]) drafts.value[tag.id] = draftOf(tag); }), {immediate: true});
const draft = (tag) => drafts.value[tag.id] ?? draftOf(tag);

const pickFile = () => fileInput.value?.click();
const onFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    importing.value = true;
    file.text().then(text => {
        const rows = parseTagFile(text);
        if (rows.length === 0) { message.value = {severity: "warn", text: t("controller-tags.empty-file")}; return; }
        return store.importControllerTags(systemId.value, controllerId.value, rows).then(imported => {
            if (imported) message.value = {severity: "success", text: t("controller-tags.imported", {count: imported.length})};
        });
    }).catch(err => { message.value = {severity: "error", text: err.message}; }).finally(() => { importing.value = false; event.target.value = ""; });
};

const confirm = (tag) => {
    const d = draft(tag);
    const entity = Object.assign(Object.create(Object.getPrototypeOf(tag)), tag, {role: d.role, subsystemId: d.subsystemId, parameter: d.parameter});
    store.confirmTagMapping(systemId.value, controllerId.value, entity).then(updated => {
        if (updated) { delete drafts.value[tag.id]; message.value = {severity: "success", text: t("controller-tags.confirmed", {tag: updated.tagName})}; }
        else message.value = {severity: "error", text: store.lastError ?? t("errors.occurred")};
    });
};

const back = () => router.push({name: "equipment-hvof-system-detail", params: {id: systemId.value}});
onMounted(() => store.fetchAll().then(() => store.fetchControllerTags(systemId.value, controllerId.value)));
</script>

<template>
  <section class="p-4 md:p-5">
    <pv-button :label="t('hvof-system.back')" icon="pi pi-arrow-left" text @click="back"/>
    <div class="flex align-items-center justify-content-between flex-wrap gap-2 mt-2 mb-3">
      <div>
        <h1 class="m-0 text-3xl font-bold text-color">{{ t('controller-tags.title') }}</h1>
        <p class="m-0 text-color-secondary" v-if="system && controller">{{ system.displayName }} · #{{ controller.controllerNumber }} {{ controller.manufacturer }} {{ controller.model }} ({{ controller.ipAddress }})</p>
      </div>
      <div v-if="canConfirm" class="flex gap-2">
        <input ref="fileInput" type="file" accept=".csv,.json,text/csv,application/json" class="hidden" @change="onFile"/>
        <pv-button :label="t('controller-tags.import')" icon="pi pi-upload" :loading="importing" @click="pickFile"/>
      </div>
    </div>
    <p class="text-color-secondary mt-0">{{ t('controller-tags.hint') }}</p>
    <pv-message v-if="message" :severity="message.severity" class="mb-3" closable @close="message = null">{{ message.text }}</pv-message>

    <pv-data-table :value="tags" paginator :rows="15" striped-rows>
      <template #empty>{{ t('controller-tags.empty') }}</template>
      <pv-column field="tagName" :header="t('controller-tags.tag-name')" sortable/>
      <pv-column field="dataType" :header="t('controller-tags.data-type')" style="width: 6rem"/>
      <pv-column :header="t('controller-tags.proposal')">
        <template #body="{ data }">
          <span class="text-sm text-color-secondary">{{ t('controller-tags.role-option.' + data.role) }}<template v-if="data.proposedSubsystemType"> · {{ t('subsystem.type-option.' + data.proposedSubsystemType) }}</template><template v-if="data.parameter"> · {{ data.parameter }}</template></span>
        </template>
      </pv-column>
      <pv-column :header="t('controller-tags.role')" style="width: 12rem">
        <template #body="{ data }">
          <pv-select v-if="canConfirm" v-model="draft(data).role" :options="roleOptions" option-label="label" option-value="value" class="w-full">
            <template #option="{ option }">{{ t('controller-tags.role-option.' + option.value) }}</template>
            <template #value="{ value }">{{ value ? t('controller-tags.role-option.' + value) : '' }}</template>
          </pv-select>
          <span v-else>{{ t('controller-tags.role-option.' + data.role) }}</span>
        </template>
      </pv-column>
      <pv-column :header="t('controller-tags.subsystem')" style="width: 14rem">
        <template #body="{ data }">
          <pv-select v-if="canConfirm && (draft(data).role === 'ANALOG_READING' || draft(data).role === 'FAULT_INDICATOR')" v-model="draft(data).subsystemId" :options="subsystemOptions" option-label="label" option-value="value" class="w-full" :placeholder="t('controller-tags.pick-subsystem')"/>
          <span v-else-if="data.subsystemId">{{ subsystems.find(s => s.id === data.subsystemId)?.alias ?? '#' + data.subsystemId }}</span>
          <span v-else>–</span>
        </template>
      </pv-column>
      <pv-column :header="t('controller-tags.parameter')" style="width: 13rem">
        <template #body="{ data }">
          <pv-select v-if="canConfirm && draft(data).role === 'ANALOG_READING'" v-model="draft(data).parameter" :options="parameterOptions(draft(data))" option-label="label" option-value="value" class="w-full" :placeholder="t('controller-tags.pick-parameter')" editable/>
          <span v-else>{{ data.parameter ?? '–' }}</span>
        </template>
      </pv-column>
      <pv-column :header="t('controller-tags.status')" style="width: 8rem">
        <template #body="{ data }"><pv-tag :value="t('controller-tags.status-option.' + data.mappingStatus)" :severity="data.isConfirmed ? 'success' : 'warn'"/></template>
      </pv-column>
      <pv-column v-if="canConfirm" :header="t('common.actions')" style="width: 6rem">
        <template #body="{ data }"><pv-button icon="pi pi-check" text rounded severity="success" v-tooltip.top="t('controller-tags.confirm')" @click="confirm(data)"/></template>
      </pv-column>
    </pv-data-table>
  </section>
</template>

<style scoped>
</style>
