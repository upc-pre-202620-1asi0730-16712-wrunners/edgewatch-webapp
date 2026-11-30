<script setup lang="js">
import {onMounted, onUnmounted, ref, watch} from "vue";
import {useRouter} from "vue-router";
import {useI18n} from "vue-i18n";
import useNotificationsStore from "@/notifications/application/notifications.store.js";
import useIamStore from "@/iam/application/iam.store.js";

/**
 * Bell of the top bar: pending alerts count with a popover of the latest five; polls the platform while signed in.
 */
const {t} = useI18n();
const router = useRouter();
const store = useNotificationsStore();
const iam = useIamStore();
const menu = ref(null);

const toggle = (event) => menu.value.toggle(event);
const open = (alert) => { menu.value.hide(); router.push({name: "notifications-alerts", query: alert ? {id: alert.id} : {}}); };
const formatDate = (d) => new Date(d).toLocaleString("es-PE", {dateStyle: "short", timeStyle: "short"});

watch(() => iam.isSignedIn, (signedIn) => signedIn ? store.startPolling() : store.stopPolling(), {immediate: true});
onMounted(() => { if (iam.isSignedIn) store.startPolling(); });
onUnmounted(() => store.stopPolling());
</script>

<template>
  <template v-if="iam.isSignedIn">
    <pv-button icon="pi pi-bell" text rounded :badge="store.pendingCount ? String(store.pendingCount) : null" :badge-severity="store.pendingCriticalCount ? 'danger' : 'warn'"
               v-tooltip.bottom="t('alerts.title')" @click="toggle"/>
    <pv-popover ref="menu">
      <div class="flex flex-column gap-2 w-22rem">
        <div class="flex align-items-center justify-content-between">
          <strong>{{ t('alerts.pending', {count: store.pendingCount}) }}</strong>
          <pv-button :label="t('alerts.see-all')" link class="p-0" @click="open(null)"/>
        </div>
        <p v-if="store.pendingCount === 0" class="m-0 text-color-secondary text-sm">{{ t('alerts.none-pending') }}</p>
        <div v-for="alert in store.pendingAlerts.slice(0, 5)" :key="alert.id" class="alert-row cursor-pointer" @click="open(alert)">
          <pv-tag :value="t('alerts.severity-option.' + alert.severity)" :severity="alert.isCritical ? 'danger' : 'warn'"/>
          <div class="flex-grow-1">
            <div class="text-sm font-medium">{{ alert.title }}</div>
            <small class="text-color-secondary">{{ formatDate(alert.generatedAt) }}</small>
          </div>
        </div>
      </div>
    </pv-popover>
  </template>
</template>

<style scoped>
.alert-row { display: flex; gap: 10px; align-items: flex-start; padding: 6px 4px; border-radius: 8px; }
.alert-row:hover { background: var(--edgewatch-surface, #f3f4f6); }
</style>
