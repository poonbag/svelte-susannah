import { mount } from 'svelte';
import App from './App.svelte';
import './app.css';

function start() {
    for (const target of document.querySelectorAll('[data-her-mark]'))
{
    const base = target.dataset.base || '/'
    mount(App, { target, props: { base } })

}
}

if (document.readyState === 'loading')
document.addEventListener('DOMContentLoaded', start)
else start()
