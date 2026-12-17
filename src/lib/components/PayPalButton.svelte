<script>
    import { tick } from 'svelte'

    let { policy, onPaymentSuccess } = $props()

    const PAYPAL_SDK_URL = 'https://www.paypal.com/sdk/js?client-id=ASuYQwHvylMxcOFJyqs35jQwHrjNaIV41-whKByL80SZa7_ha5PTErowSvET24-IfMqEUqgSTNcCY1gp&currency=USD'
    const SCRIPT_ID = 'paypal-sdk-script'

    let sdkLoaded = $state(false)
    let paypalContainer = $state()
    let isRendering = false
    let errorMessage = $state('')

    async function readError(res, fallback) {
        try {
            const data = await res.json()
            return data.message || fallback
        } catch {
            return fallback
        }
    }

    async function renderButton() {
        if (!window.paypal || !paypalContainer || isRendering) return
        isRendering = true
        await tick()

        try {
            await window.paypal.Buttons({
                style: {
                    layout: 'vertical',
                    color: 'blue',
                    shape: 'rect',
                    label: 'pay',
                    height: 50
                },
                createOrder: async () => {
                    errorMessage = ''
                    const res = await fetch('/internal/paypal/create-order', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ policyId: policy.id, amount: policy.base_price })
                    })

                    if (!res.ok) {
                        // Throwing makes PayPal abort the flow and call onError
                        throw new Error(await readError(res, 'Could not create the order.'))
                    }

                    const { order } = await res.json()
                    return order.id
                },
                onApprove: async (data) => {
                    const res = await fetch('/internal/paypal/capture-order', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ orderId: data.orderID })
                    })
                    const result = await res.json().catch(() => ({}))

                    if (res.ok && result.success) {
                        onPaymentSuccess(result.policy.policy_number)
                    } else {
                        errorMessage = result.message || 'Payment could not be completed.'
                    }
                },
                onCancel: () => {
                    errorMessage = 'Payment was cancelled.'
                },
                onError: (err) => {
                    console.error('PayPal error:', err)
                    errorMessage = err?.message || 'Something went wrong with the payment.'
                }
            }).render(paypalContainer)
        } catch (err) {
            console.error('PayPal render failed:', err)
            errorMessage = 'Could not display the PayPal button.'
        } finally {
            isRendering = false
        }
    }

    $effect(() => {
        if (window.paypal) {
            sdkLoaded = true
            renderButton()
            return
        }

        let script = document.getElementById(SCRIPT_ID)
        if (!script) {
            script = document.createElement('script')
            script.id = SCRIPT_ID
            script.src = PAYPAL_SDK_URL
            script.async = true
            document.body.appendChild(script)
        }

        script.addEventListener('load', () => {
            sdkLoaded = true
            renderButton()
        })
        script.addEventListener('error', () => {
            errorMessage = 'Greška pri učitavanju PayPal skripte.'
        })
    })
</script>


<div class="w-full min-h-[150px] flex flex-col items-center justify-center">
    {#if !sdkLoaded && !errorMessage}
        <div class="flex flex-col items-center gap-3">
            <div class="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin">
            </div>
            <p class="text-white text-[10px] font-black uppercase tracking-widest"> PayPal initialization</p>
        </div>
    {/if}

    <!-- PayPal renders into this element; Svelte never puts its own nodes inside it -->
    <div bind:this={paypalContainer} class="w-full"></div>

    {#if errorMessage}
        <p class="mt-3 text-red-400 text-[11px] font-bold text-center">{errorMessage}</p>
    {/if}
</div>
