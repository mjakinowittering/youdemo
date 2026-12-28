<script lang="ts">
    import { Mic01Icon, MicOff01Icon } from '@hugeicons/core-free-icons';
    import { onMount } from 'svelte';

    import MenuOptions from '$lib/components/MenuOptions.svelte';

    import { deviceStore } from '$lib/deviceStore.svelte.js';
    import { m } from '$lib/paraglide/messages.js';

    import DockControl from './DockControl.svelte';

    interface Props {
        micMuted?: boolean;
        disabled?: boolean;
    }

    let { micMuted = $bindable(false), disabled = false }: Props = $props();

    let micDevices = $state<MediaDeviceInfo[]>([]);

    let micLabel = $derived(
        micDevices.find((d) => d.deviceId === deviceStore.micDeviceId)?.label ||
            m.mic_default_hint()
    );

    onMount(async () => {
        const devices = await navigator.mediaDevices
            .enumerateDevices()
            .catch(() => [] as MediaDeviceInfo[]);
        micDevices = devices.filter((d) => d.kind === 'audioinput');
        if (!deviceStore.micDeviceId && micDevices.length)
            deviceStore.micDeviceId = micDevices[0].deviceId;
    });
</script>

<DockControl
    icon={micMuted ? MicOff01Icon : Mic01Icon}
    label={micMuted ? m.mic_muted_label() : m.mic_on_label()}
    tone={micMuted ? 'off' : 'plain'}
    action={micMuted ? m.mic_unmute() : m.mic_mute()}
    menuLabel={m.mic_menu_label()}
    tooltip={micLabel}
    {disabled}
    ontoggle={() => (micMuted = !micMuted)}
>
    {#snippet menu()}
        <MenuOptions
            options={micDevices.map((d) => ({
                value: d.deviceId,
                label: d.label || m.mic_unnamed_label()
            }))}
            value={deviceStore.micDeviceId ?? undefined}
            onselect={(id) => (deviceStore.micDeviceId = id)}
            empty={m.mic_none_label()}
        />
    {/snippet}
</DockControl>
