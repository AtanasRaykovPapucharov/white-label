import { watch } from 'vue'

/** v-now="step" (a ref): marks the sounding step with data-now on one element, and CSS
    lights the cells with the same data-i (app.scss). Sixteen times a bar it is one
    attribute that changes, instead of a few hundred cells being compared again. */
export const vNow = {
  mounted: (el, { value }) => (el._now = watch(value, (v) => (el.dataset.now = v), { immediate: true })),
  beforeUnmount: (el) => el._now(),
}
