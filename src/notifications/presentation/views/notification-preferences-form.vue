<script setup lang="js">
import {onMounted, reactive, ref} from "vue";
import {useI18n} from "vue-i18n";
import useNotificationsStore from "@/notifications/application/notifications.store.js";
import {ALERT_SEVERITIES} from "@/notifications/domain/model/alert.entity.js";
import {NotificationPreference} from "@/notifications/domain/model/notification-preference.entity.js";

/**
 * Notification preferences of the signed-in user (US33): channels, minimum e-mail severity and alert types.
 */
const {t} = useI18n();
const store = useNotificationsStore();
const form = reactive(new NotificationPreference({}));
const saved = ref(false);
const severityOptions = ALERT_SEVERITIES.map(value => ({value, label: t("alerts.severity-option." + value)}));
const types = [["parameterDeviations", "PARAMETER_DEVIATION"], ["criticalFaults", "CRITICAL_FAULT"], ["recurringPatterns", "RECURRING_PATTERN"], ["prematureFailures", "PREMATURE_FAILURE"]];

const save = () => { saved.value = false; store.savePreferences(form).then(p => { if (p) { Object.assign(form, p); saved.value = true; } }); };
onMounted(() => store.fetchPreferences().then(p => p && Object.assign(form, p)));
</script>

<template>
  <section class="p-4 md:p-5">
    <h1 class="mt-0 text-3xl font-bold text-color">{{ t('notification-preferences.title') }}</h1>
    <p class="text-color-secondary">{{ t('notification-preferences.hint') }}</p>
    <pv-message v-if="store.error" severity="error" class="mb-3">{{ store.error }}</pv-message>
    <pv-message v-if="saved" severity="success" class="mb-3">{{ t('notification-preferences.saved') }}</pv-message>
    <pv-card class="max-w-40rem">
      <template #content>
        <h3 class="mt-0">{{ t('notification-preferences.channels') }}</h3>
        <div class="flex flex-column gap-3">
          <label class="flex align-items-center gap-2"><pv-checkbox v-model="form.inAppEnabled" binary/>{{ t('notification-preferences.in-app') }}</label>
          <label class="flex align-items-center gap-2"><pv-checkbox v-model="form.emailEnabled" binary/>{{ t('notification-preferences.email') }}</label>
          <div class="flex align-items-center gap-2 pl-4">
            <span>{{ t('notification-preferences.minimum-email-severity') }}</span>
            <pv-select v-model="form.minimumEmailSeverity" :options="severityOptions" option-label="label" option-value="value" :disabled="!form.emailEnabled" class="w-10rem"/>
          </div>
        </div>
        <h3>{{ t('notification-preferences.types') }}</h3>
        <div class="flex flex-column gap-3">
          <label v-for="[field, type] in types" :key="field" class="flex align-items-center gap-2">
            <pv-checkbox v-model="form[field]" binary/>{{ t('alerts.type-option.' + type) }}
          </label>
        </div>
      </template>
      <template #footer>
        <pv-button :label="t('common.save')" icon="pi pi-save" @click="save"/>
      </template>
    </pv-card>
  </section>
</template>

<style scoped>
</style>
