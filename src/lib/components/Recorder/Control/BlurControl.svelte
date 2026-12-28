<script lang="ts">
    import { BlurIcon, UserIcon } from '@hugeicons/core-free-icons';

    import MenuOptions from '$lib/components/MenuOptions.svelte';

    import type { BlurIntensity } from '$lib/blurProcessor.js';
    import { m } from '$lib/paraglide/messages.js';

    import DockControl from './DockControl.svelte';

    interface Props {
        blurOn?: boolean;
        intensity?: BlurIntensity;
        disabled?: boolean;
    }

    let {
        blurOn = $bindable(false),
        intensity = $bindable<BlurIntensity>('default'),
        disabled = false
    }: Props = $props();

    const intensities: { value: BlurIntensity; label: string }[] = [
        { value: 'light', label: m.blur_intensity_light() },
        { value: 'default', label: m.blur_intensity_default() },
        { value: 'heavy', label: m.blur_intensity_heavy() }
    ];

    let tooltip = $derived(
        !blurOn
            ? m.blur_off_hint()
            : intensity === 'default'
              ? m.blur_on_hint()
              : m.blur_intensity_hint({
                    intensity:
                        intensities.find((i) => i.value === intensity)?.label ??
                        ''
                })
    );
</script>

<DockControl
    icon={blurOn ? BlurIcon : UserIcon}
    label={blurOn ? m.blur_on_label() : m.blur_off_label()}
    tone={blurOn ? 'on' : 'plain'}
    action={blurOn ? m.blur_disable() : m.blur_enable()}
    menuLabel={m.blur_menu_label()}
    {tooltip}
    {disabled}
    ontoggle={() => (blurOn = !blurOn)}
>
    {#snippet menu()}
        <MenuOptions
            options={intensities}
            value={intensity}
            onselect={(value) => (intensity = value)}
        />
    {/snippet}
</DockControl>
