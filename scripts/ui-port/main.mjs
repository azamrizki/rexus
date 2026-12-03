/**
 * Mounts one Showcase example outside Inertia for screenshot comparison (used by compare.mjs).
 */
import '../../resources/assets/css/app.css';
import { mount } from 'svelte';
import Showcase from '../../resources/svelte/components/demo/Showcase.svelte';

const query = new URLSearchParams(location.search);
if (query.get('theme') === 'dark') document.documentElement.classList.add('dark');
const target = document.getElementById('app');
if (target) mount(Showcase, { target, props: { example: query.get('example') } });
