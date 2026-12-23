import '@mozra-the-great/kern/themes.css';
import { ThemeToggle } from '@mozra-the-great/kern';
import { mount } from 'svelte';

// An app that uses ThemeToggle and never calls setSeason (#257): it must not load the season code.
const target = document.getElementById('app');
if (!target) throw new Error('#app is missing');
mount(ThemeToggle, { target });
