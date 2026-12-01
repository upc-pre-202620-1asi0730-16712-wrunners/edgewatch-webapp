import {defineStore} from "pinia";
import {computed, ref} from "vue";
import {BillingApi} from "@/billing/infrastructure/billing-api.js";
import {PlanAssembler} from "@/billing/infrastructure/plan.assembler.js";
import {SubscriptionAssembler} from "@/billing/infrastructure/subscription.assembler.js";
import {errorMessageOf} from "@/shared/infrastructure/base-api.js";
import useIamStore from "@/iam/application/iam.store.js";

const billingApi = new BillingApi();

/**
 * Application store of the Billing bounded context: the plan catalog and the subscriptions of the signed-in organization.
 */
const useBillingStore = defineStore("billing", () => {
    const iam = useIamStore();
    const plans = ref([]);
    const subscriptions = ref([]);
    const loaded = ref(false);
    const error = ref(null);

    const subscription = computed(() => subscriptions.value.find(s => s.isActive) ?? null);
    const currentPlan = computed(() => subscription.value ? plans.value.find(p => p.id === subscription.value.planId) ?? null : null);
    const allowedPlanType = computed(() => iam.isSupplier ? "OPERATOR" : "ASSET_OWNER");

    const fail = (err) => { console.error(err); error.value = errorMessageOf(err); return null; };

    function load() {
        if (!iam.isSignedIn) return Promise.resolve();
        error.value = null;
        return Promise.all([billingApi.getPlans(), billingApi.getSubscriptions()]).then(([plansResponse, subscriptionsResponse]) => {
            plans.value = PlanAssembler.toEntitiesFromResponse(plansResponse);
            subscriptions.value = SubscriptionAssembler.toEntitiesFromResponse(subscriptionsResponse);
            loaded.value = true;
        }).catch(fail);
    }

    function canSelect(plan) {
        return plan.planType === allowedPlanType.value && currentPlan.value?.id !== plan.id;
    }

    /** Subscribes the organization to the plan; the platform cancels the previous active subscription, so the list is reloaded. */
    function selectPlan(plan) {
        if (!canSelect(plan)) return Promise.resolve(null);
        error.value = null;
        return billingApi.selectPlan(plan.id).then(response => {
            const created = SubscriptionAssembler.toEntityFromResource(response.data);
            return billingApi.getSubscriptions().then(r => { subscriptions.value = SubscriptionAssembler.toEntitiesFromResponse(r); return created; });
        }).catch(fail);
    }

    return {plans, subscriptions, loaded, error, subscription, currentPlan, allowedPlanType, load, canSelect, selectPlan};
});

export default useBillingStore;
