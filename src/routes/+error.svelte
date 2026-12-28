<script lang="ts">
    import { resolve } from '$app/paths';
    import { page } from '$app/state';

    import { Button } from '$lib/components/ui/button';

    import { m } from '$lib/paraglide/messages.js';
    import { APP_NAME } from '$lib/titles.js';
</script>

<svelte:head>
    <title
        >{m.title_suffixed({ text: String(page.status), app: APP_NAME })}</title
    >
</svelte:head>

<div
    class="flex h-full flex-col items-center justify-center gap-4 bg-yd-sand p-6 text-center"
>
    <h1 class="text-screen text-balance text-yd-ink">{page.status}</h1>
    <p class="text-lead text-yd-muted">
        {page.status === 404
            ? m.error_page_not_found()
            : (page.error?.message ?? m.error_page_fallback())}
    </p>
    <Button href={resolve('/')}>{m.error_page_back()}</Button>
</div>
