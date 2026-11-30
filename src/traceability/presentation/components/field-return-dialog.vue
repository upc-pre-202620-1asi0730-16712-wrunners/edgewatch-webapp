<script setup lang="js">
import {reactive, ref, watch} from "vue";
import {useI18n} from "vue-i18n";

/**
 * Dialog to register the return of a delivered component from the field (hourmeter reached, date and reason).
 */
const props = defineProps({visible: {type: Boolean, default: false}, hourmeterAtDelivery: {type: Number, default: 0}, pcrTargetHours: {type: Number, default: 0}});
const emit = defineEmits(["update:visible", "confirm"]);
const {t} = useI18n();
const form = reactive({hourmeterAtReturn: 0, returnedAt: new Date(), reason: ""});
const submitted = ref(false);

watch(() => props.visible, (visible) => { if (visible) { form.hourmeterAtReturn = props.hourmeterAtDelivery; form.returnedAt = new Date(); form.reason = ""; submitted.value = false; } });
const valid = () => form.hourmeterAtReturn >= props.hourmeterAtDelivery && form.reason.trim().length > 0 && form.returnedAt;
const toIsoDate = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().substring(0, 10);
const confirm = () => {
    submitted.value = true;
    if (!valid()) return;
    emit("confirm", {hourmeterAtReturn: form.hourmeterAtReturn, returnedAt: toIsoDate(form.returnedAt), reason: form.reason.trim()});
    emit("update:visible", false);
};
</script>

<template>
  <pv-dialog :visible="visible" modal :header="t('field-returns.register')" class="w-full md:w-30rem" @update:visible="emit('update:visible', $event)">
    <div class="flex flex-column gap-4 pt-2">
      <p class="m-0 text-color-secondary text-sm">{{ t('field-returns.hint', {delivery: hourmeterAtDelivery, target: pcrTargetHours}) }}</p>
      <pv-float-label variant="on">
        <pv-input-number id="hourmeter" v-model="form.hourmeterAtReturn" :min="0" class="w-full" :invalid="submitted && form.hourmeterAtReturn < hourmeterAtDelivery"/>
        <label for="hourmeter">{{ t('field-returns.hourmeter-at-return') }}</label>
      </pv-float-label>
      <pv-float-label variant="on">
        <pv-date-picker id="returned-at" v-model="form.returnedAt" date-format="yy-mm-dd" class="w-full" :max-date="new Date()"/>
        <label for="returned-at">{{ t('field-returns.returned-at') }}</label>
      </pv-float-label>
      <pv-float-label variant="on">
        <pv-textarea id="reason" v-model="form.reason" rows="3" class="w-full" :invalid="submitted && !form.reason.trim()"/>
        <label for="reason">{{ t('field-returns.reason') }}</label>
      </pv-float-label>
    </div>
    <template #footer>
      <pv-button :label="t('common.cancel')" text @click="emit('update:visible', false)"/>
      <pv-button :label="t('field-returns.register')" icon="pi pi-check" @click="confirm"/>
    </template>
  </pv-dialog>
</template>
