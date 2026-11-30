import {defineStore} from "pinia";
import {computed, ref} from "vue";
import {NotificationsApi} from "@/notifications/infrastructure/notifications-api.js";
import {AlertAssembler} from "@/notifications/infrastructure/alert.assembler.js";
import {NotificationPreferenceAssembler} from "@/notifications/infrastructure/notification-preference.assembler.js";
import {errorMessageOf} from "@/shared/infrastructure/base-api.js";
import useIamStore from "@/iam/application/iam.store.js";

const notificationsApi = new NotificationsApi();
const POLL_INTERVAL_MS = 60_000;

/**
 * Application store of the Notifications bounded context: the alerts of the signed-in user (polled every minute while the shell is open) and the preferences.
 */
const useNotificationsStore = defineStore("notifications", () => {
    const alerts = ref([]);
    const alertsLoaded = ref(false);
    const preference = ref(null);
    const error = ref(null);
    let timer = null;

    const pendingAlerts = computed(() => alerts.value.filter(a => a.isPending));
    const pendingCount = computed(() => pendingAlerts.value.length);
    const pendingCriticalCount = computed(() => pendingAlerts.value.filter(a => a.isCritical).length);

    const fail = (err) => { console.error(err); error.value = errorMessageOf(err); return null; };

    function fetchAlerts(filters = {}) {
        if (!useIamStore().isSignedIn) return Promise.resolve([]);
        error.value = null;
        return notificationsApi.getAlerts(filters).then(response => {
            alerts.value = AlertAssembler.toEntitiesFromResponse(response);
            alertsLoaded.value = true;
            return alerts.value;
        }).catch(fail);
    }

    function attendAlert(id) {
        error.value = null;
        return notificationsApi.attendAlert(id).then(response => {
            const updated = AlertAssembler.toEntityFromResource(response.data);
            const index = alerts.value.findIndex(a => a.id === updated.id);
            if (index === -1) alerts.value.push(updated); else alerts.value[index] = updated;
            return updated;
        }).catch(fail);
    }

    /** Polls the pending alerts while the user is signed in (US31: react while the run is in progress). */
    function startPolling() {
        if (timer) return;
        fetchAlerts();
        timer = setInterval(() => fetchAlerts(), POLL_INTERVAL_MS);
    }

    function stopPolling() {
        if (timer) clearInterval(timer);
        timer = null;
        alerts.value = [];
        alertsLoaded.value = false;
    }

    function fetchPreferences() {
        error.value = null;
        return notificationsApi.getNotificationPreferences().then(response => {
            preference.value = NotificationPreferenceAssembler.toEntityFromResource(response.data);
            return preference.value;
        }).catch(fail);
    }

    function savePreferences(entity) {
        error.value = null;
        return notificationsApi.updateNotificationPreferences(NotificationPreferenceAssembler.toResourceFromEntity(entity)).then(response => {
            preference.value = NotificationPreferenceAssembler.toEntityFromResource(response.data);
            return preference.value;
        }).catch(fail);
    }

    return {alerts, alertsLoaded, preference, error, pendingAlerts, pendingCount, pendingCriticalCount, fetchAlerts, attendAlert, startPolling, stopPolling, fetchPreferences, savePreferences};
});

export default useNotificationsStore;
