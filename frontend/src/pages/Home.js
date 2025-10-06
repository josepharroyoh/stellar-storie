import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// src/pages/Home.tsx
import { useState } from "react";
import EarthGlobe from "../components/EarthGlobe";
import Sun from "../components/Sun";
import StoryPanel from "../components/StoryPanel";
import "./Home.css";
import ISS from "../components/ISS";
import Airplane from "../components/Airplane";
import CoriCME from "../components/CoriCME";
import Auroras from "../components/Auroras";
const storyPanels = [
    {
        visual: "The sun, big and bright. A huge wave of energy, Cori, breaks away from it.",
        text: "From the Sun, <b>Cori</b>, a giant <span class='highlight-sun'>Coronal Mass Ejection</span>, was born. This is how <span class='highlight-orange'>Space Weather</span> begins: a <span class='highlight-energy'>journey of energy</span> traveling through space!",
    },
    {
        visual: "Cori travels through the dark space. She looks curious and heads towards Earth, which shines in the distance.",
        text: "Cori did not travel on purpose; the Sun propelled her on a <span class='highlight-orange'>great journey</span>. Her destination: the planet <span class='highlight-earth'>Earth</span>!",
    },
    {
        visual: "Cori passes near the International Space Station. Inside, an astronaut makes sure the equipment is protected.",
        text: "<b>'Be careful!'</b> Cori thought. Her <span class='highlight-danger'>energy</span> was so strong that <span class='highlight-danger'>astronauts</span> had to protect themselves from her <span class='highlight-danger'>radiation</span>.",
    },
    {
        visual: "A plane flies over the clouds. The GPS screen in the cockpit shows a small interference. The pilot watches carefully.",
        text: "Cori's energy also affected communications, causing pilots' <span class='highlight-gps'>GPS</span> to fail for a moment.",
    },
    {
        visual: "Cori's energy collides with the Earth's magnetic field, creating beautiful auroras in the sky. Below, in a control room, an electric grid operator works on his computer to keep the city lights on.",
        text: "Her arrival created an incredible light show, the <span class='highlight-aurora'>aurora</span>. But it also alerted the <span class='highlight-power'>electric grid operators</span> to protect our <span class='highlight-power'>power</span>.",
    },
    {
        visual: "Cori moves away from Earth, which now glows with auroras. Cori looks back, thoughtfully.",
        text: "Cori understood her impact: she could create <span class='highlight-aurora'>beauty</span> and <span class='highlight-danger'>challenges</span>. And the humans on <span class='highlight-earth'>Earth</span> were very smart to prepare for Space Weather!",
    },
];
export default function Home() {
    const [currentPanelIndex, setCurrentPanelIndex] = useState(0);
    const handleNext = () => {
        setCurrentPanelIndex((prevIndex) => Math.min(prevIndex + 1, storyPanels.length - 1));
    };
    const handlePrevious = () => {
        setCurrentPanelIndex((prevIndex) => Math.max(prevIndex - 1, 0));
    };
    const currentPanel = storyPanels[currentPanelIndex];
    return (_jsxs("div", { className: "page home no-scroll-x", children: [_jsxs("div", { className: "story-panels-container", children: [_jsx(StoryPanel, { panelNumber: currentPanelIndex + 1, visual: currentPanel.visual, text: currentPanel.text }), _jsxs("div", { className: "navigation-buttons", children: [_jsx("button", { onClick: handlePrevious, disabled: currentPanelIndex === 0, children: "Previous" }), _jsx("button", { onClick: handleNext, disabled: currentPanelIndex === storyPanels.length - 1, children: "Next" })] })] }), _jsxs("div", { className: "scene", children: [_jsxs("div", { className: "globe-container", children: [_jsx(EarthGlobe, { vh: 80, widthVw: 30, autoRotate: true, autoRotateSpeed: 0.7 }), _jsx(Auroras, {})] }), _jsx(Sun, {}), _jsx(ISS, {}), _jsx(Airplane, {}), _jsx(CoriCME, { isActive: true })] })] }));
}
