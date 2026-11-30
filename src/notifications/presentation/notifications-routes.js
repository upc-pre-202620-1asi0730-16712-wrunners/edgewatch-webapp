const alertList = () => import("./views/alert-list.vue");
const notificationPreferencesForm = () => import("./views/notification-preferences-form.vue");

/** Routes of the Notifications bounded context, mounted under /notifications (every signed-in user). */
const notificationsRoutes = [
    {path: "alerts",      name: "notifications-alerts",      component: alertList,                   meta: {title: "Alerts"}},
    {path: "preferences", name: "notifications-preferences", component: notificationPreferencesForm, meta: {title: "Notification Preferences"}}
];

export default notificationsRoutes;
