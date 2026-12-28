<script lang="ts">
    import { ComputerScreenShareIcon } from '@hugeicons/core-free-icons';

    import Icon from '$lib/components/Icon.svelte';

    import { m } from '$lib/paraglide/messages.js';
</script>

<!-- Stands in for the share before one is chosen (Setup, and Review once it ends) -->
<div class="flex flex-col items-center gap-2 text-center">
    <Icon icon={ComputerScreenShareIcon} size={40} />
    <p class="text-row">{m.share_placeholder_title()}</p>
    <p class="text-small text-yd-muted">{m.share_placeholder_note()}</p>
</div>
