<script lang="ts">
    import {
        Alert02Icon,
        Copy01Icon,
        RefreshIcon
    } from '@hugeicons/core-free-icons';

    import Icon from '$lib/components/Icon.svelte';
    import StageCard from '$lib/components/StageCard.svelte';
    import TechnicalDetails from '$lib/components/TechnicalDetails.svelte';
    import { Button } from '$lib/components/ui/button/index.js';

    import { m } from '$lib/paraglide/messages.js';

    interface Props {
        /** Why, in words. */
        reason: string;
        /** The error and its stack, under Technical details and for Copy error. */
        details: string;
        onretry: () => void;
    }

    let { reason, details, onretry }: Props = $props();
</script>

<StageCard class="w-130">
    <div class="flex items-center gap-2.5">
        <Icon icon={Alert02Icon} size={24} class="text-yd-danger" />
        <h2 class="text-dialog">{m.export_failed_title()}</h2>
    </div>
    <p class="text-body text-yd-muted">
        {m.export_failed_description({ reason })}
    </p>
    <TechnicalDetails {details} />
    <div class="flex items-center gap-3.5">
        <Button variant="primary" onclick={onretry}
            ><Icon icon={RefreshIcon} />{m.export_failed_retry()}</Button
        >
        <Button
            variant="ghost"
            onclick={() => navigator.clipboard?.writeText(details)}
        >
            <Icon icon={Copy01Icon} />{m.export_failed_copy()}
        </Button>
    </div>
</StageCard>
