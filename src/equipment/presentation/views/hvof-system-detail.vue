<script setup lang="js">
import {computed, onMounted, ref} from "vue";
import {useRoute, useRouter} from "vue-router";
import {useI18n} from "vue-i18n";
import {useConfirm} from "primevue/useconfirm";
import useEquipmentStore from "@/equipment/application/equipment.store.js";
import useIamStore from "@/iam/application/iam.store.js";
import {ROLE} from "@/iam/domain/model/role.entity.js";
import {HVOF_SYSTEM_STATUSES} from "@/equipment/domain/model/hvof-system.entity.js";
import SystemSessionHistory from "@/process-monitoring/presentation/components/system-session-history.vue";

const {t} = useI18n();
const route = useRoute();
const router = useRouter();
const store = useEquipmentStore();
const iam = useIamStore();
const confirm = useConfirm();

const systemId = computed(() => parseInt(route.params.id));
const system = computed(() => store.getHvofSystemById(systemId.value));
const controllers = computed(() => store.controllersOf(systemId.value));
const subsystems = computed(() => store.subsystemsOf(systemId.value));
const recipes = computed(() => store.recipesOf(systemId.value));

const back = () => router.push({name: "equipment-hvof-systems"});
const newController = () => router.push({name: "equipment-controller-new", params: {id: systemId.value}});
const editController = (controllerId) => router.push({name: "equipment-controller-edit", params: {id: systemId.value, controllerId}});
const newSubsystem = () => router.push({name: "equipment-subsystem-new", params: {id: systemId.value}});
const editSubsystem = (subsystemId) => router.push({name: "equipment-subsystem-edit", params: {id: systemId.value, subsystemId}});
const newPart = (subsystemId) => router.push({name: "equipment-part-new", params: {id: systemId.value, subsystemId}});
const confirmDeletePart = (part) => confirm.require({
    message: t("subsystems.confirm-delete-part", {serial: part.serialNumber}),
    header: t("customers.delete-header"), icon: "pi pi-exclamation-triangle",
    acceptLabel: t("common.yes"), rejectLabel: t("common.no"), acceptClass: "p-button-danger",
    accept: () => store.deletePart(part.id)
});
const newRecipe = () => router.push({name: "equipment-recipe-new", params: {id: systemId.value}});
const editRecipe = (recipeId) => router.push({name: "equipment-recipe-edit", params: {id: systemId.value, recipeId}});
const publishRecipe = (recipeId) => store.publishRecipe(recipeId);
const recipeSeverity = (status) => ({DRAFT: "warn", ACTIVE: "success", RETIRED: "secondary"}[status]);

const canChangeStatus = computed(() => iam.hasRole(ROLE.ORG_ADMIN, ROLE.MAINTENANCE_SUPERVISOR));
const statusOptions = HVOF_SYSTEM_STATUSES.map(value => ({value, label: t("hvof-system.status-option." + value)}));
const statusSeverity = (status) => ({ACTIVE: "success", MAINTENANCE: "warn", OUT_OF_SERVICE: "danger"}[status]);
const statusMessage = ref(null);
const changeStatus = (status) => {
    if (!status || status === system.value?.status) return;
    store.changeHvofSystemStatus(systemId.value, status).then(updated => {
        statusMessage.value = updated ? null : (store.lastError ?? t("errors.occurred"));
    });
};
const controllerTags = (controllerId) => router.push({name: "equipment-controller-tags", params: {id: systemId.value, controllerId}});

onMounted(() => store.fetchAll());
</script>

<template>
  <section class="p-4 md:p-5">
    <pv-confirm-dialog/>
    <pv-button :label="t('hvof-system.back')" icon="pi pi-arrow-left" text @click="back"/>
    <template v-if="system">
      <h1 class="mt-2 mb-1 text-3xl font-bold text-color">{{ system.displayName }}</h1>
      <div class="flex flex-wrap gap-2 mb-3">
        <pv-chip :label="t('hvof-system.fuel-option.' + system.fuelType)" icon="pi pi-bolt"/>
        <pv-tag :value="t('hvof-system.status-option.' + system.status)" :severity="statusSeverity(system.status)" class="align-self-center"/>
        <pv-chip :label="'S/N ' + system.serialNumber"/>
        <pv-select v-if="canChangeStatus" :model-value="system.status" :options="statusOptions" option-label="label" option-value="value" class="w-14rem"
                   :placeholder="t('hvof-system.change-status')" @update:model-value="changeStatus"/>
      </div>
      <pv-message v-if="statusMessage" severity="error" class="mb-3" closable @close="statusMessage = null">{{ statusMessage }}</pv-message>

      <pv-tabs value="controllers">
        <pv-tab-list>
          <pv-tab value="controllers">{{ t('hvof-system.tab-controllers') }}</pv-tab>
          <pv-tab value="subsystems">{{ t('hvof-system.tab-subsystems') }}</pv-tab>
          <pv-tab value="recipes">{{ t('hvof-system.tab-recipes') }}</pv-tab>
          <pv-tab value="sessions">{{ t('hvof-system.tab-sessions') }}</pv-tab>
        </pv-tab-list>
        <pv-tab-panels>
          <pv-tab-panel value="controllers">
            <div class="flex flex-column gap-3 align-items-start">
              <p v-if="controllers.length === 0" class="m-0 text-color-secondary">{{ t('controllers.empty') }}</p>
              <pv-data-table v-else :value="controllers" class="w-full" striped-rows>
                <pv-column field="controllerNumber" :header="t('controllers.number')" style="width: 4rem"/>
                <pv-column field="deviceType" :header="t('controllers.device-type')"/>
                <pv-column field="manufacturer" :header="t('controllers.manufacturer')"/>
                <pv-column field="model" :header="t('controllers.model')"/>
                <pv-column :header="t('controllers.ip-address')">
                  <template #body="{ data }">{{ data.ipAddress }}:{{ data.port }}</template>
                </pv-column>
                <pv-column :header="t('controllers.protocols')">
                  <template #body="{ data }">
                    <div class="flex flex-wrap gap-1">
                      <pv-tag v-for="p in data.protocolNames" :key="p" :value="p" severity="secondary"/>
                    </div>
                  </template>
                </pv-column>
                <pv-column :header="t('controllers.actions')" style="width: 7rem">
                  <template #body="{ data }">
                    <pv-button icon="pi pi-tags" text rounded v-tooltip.top="t('controllers.tags')" @click="controllerTags(data.id)"/>
                    <pv-button icon="pi pi-pencil" text rounded @click="editController(data.id)"/>
                  </template>
                </pv-column>
              </pv-data-table>
              <pv-button v-if="iam.hasRole(ROLE.ORG_ADMIN, ROLE.MAINTENANCE_SUPERVISOR, ROLE.QUALITY_ENGINEER)" :label="t('controllers.new')" icon="pi pi-plus" @click="newController"/>
            </div>
          </pv-tab-panel>
          <pv-tab-panel value="subsystems">
            <div class="flex flex-column gap-3 align-items-start">
              <p v-if="subsystems.length === 0" class="m-0 text-color-secondary">{{ t('subsystems.empty') }}</p>
              <pv-accordion v-else multiple class="w-full">
                <pv-accordion-panel v-for="sub in subsystems" :key="sub.id" :value="sub.id">
                  <pv-accordion-header>
                    <span class="font-bold">{{ sub.alias }}</span>&nbsp;· {{ sub.name }}
                    <pv-tag class="ml-2" :value="t('subsystem.type-option.' + sub.subsystemType)" severity="secondary"/>
                  </pv-accordion-header>
                  <pv-accordion-content>
                    <p class="mt-0"><strong>{{ t('subsystems.parameters') }}:</strong>
                      <pv-chip v-for="p in sub.parameterNames" :key="p" :label="p" class="ml-1"/>
                    </p>
                    <h3 class="mb-2">{{ t('subsystems.parts') }}</h3>
                    <p v-if="store.partsOf(sub.id).length === 0" class="text-color-secondary">{{ t('subsystems.no-parts') }}</p>
                    <pv-data-table v-else :value="store.partsOf(sub.id)" size="small">
                      <pv-column :header="t('part.type')">
                        <template #body="{ data }">{{ t('part.type-option.' + data.partType) }}</template>
                      </pv-column>
                      <pv-column field="serialNumber" :header="t('part.serial-number')"/>
                      <pv-column field="manufacturer" :header="t('part.manufacturer')"/>
                      <pv-column style="width: 4rem">
                        <template #body="{ data }"><pv-button icon="pi pi-trash" text rounded severity="danger" @click="confirmDeletePart(data)"/></template>
                      </pv-column>
                    </pv-data-table>
                    <div class="flex gap-2 mt-3">
                      <pv-button :label="t('common.edit')" icon="pi pi-pencil" text @click="editSubsystem(sub.id)"/>
                      <pv-button v-if="iam.hasRole(ROLE.ORG_ADMIN, ROLE.MAINTENANCE_SUPERVISOR, ROLE.QUALITY_ENGINEER)" :label="t('subsystems.new-part')" icon="pi pi-plus" text @click="newPart(sub.id)"/>
                    </div>
                  </pv-accordion-content>
                </pv-accordion-panel>
              </pv-accordion>
              <pv-button v-if="iam.hasRole(ROLE.ORG_ADMIN, ROLE.MAINTENANCE_SUPERVISOR, ROLE.QUALITY_ENGINEER)" :label="t('subsystems.new')" icon="pi pi-plus" @click="newSubsystem"/>
            </div>
          </pv-tab-panel>
          <pv-tab-panel value="recipes">
            <div class="flex flex-column gap-3 align-items-start">
              <p v-if="recipes.length === 0" class="m-0 text-color-secondary">{{ t('recipes.empty') }}</p>
              <pv-data-table v-else :value="recipes" class="w-full" striped-rows>
                <pv-column field="recipeNumber" :header="t('recipes.number')" style="width: 4rem"/>
                <pv-column field="name" :header="t('recipes.name')"/>
                <pv-column field="powderSpecification" :header="t('recipes.powder')"/>
                <pv-column :header="t('recipes.status')">
                  <template #body="{ data }"><pv-tag :value="t('recipes.status-option.' + data.status)" :severity="recipeSeverity(data.status)"/></template>
                </pv-column>
                <pv-column :header="t('recipes.parameters')">
                  <template #body="{ data }">{{ data.parameters.length }}</template>
                </pv-column>
                <pv-column :header="t('recipes.actions')" style="width: 7rem">
                  <template #body="{ data }">
                    <pv-button icon="pi pi-pencil" text rounded @click="editRecipe(data.id)"/>
                    <pv-button v-if="data.status === 'DRAFT'" icon="pi pi-upload" text rounded v-tooltip.top="t('recipes.publish')" @click="publishRecipe(data.id)"/>
                  </template>
                </pv-column>
              </pv-data-table>
              <pv-button v-if="iam.hasRole(ROLE.ORG_ADMIN, ROLE.QUALITY_ENGINEER)" :label="t('recipes.new')" icon="pi pi-plus" @click="newRecipe"/>
            </div>
          </pv-tab-panel>
          <pv-tab-panel value="sessions">
            <system-session-history :hvof-system-id="systemId"/>
          </pv-tab-panel>
        </pv-tab-panels>
      </pv-tabs>
    </template>
  </section>
</template>

<style scoped>
</style>
