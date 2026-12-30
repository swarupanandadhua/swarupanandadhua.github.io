// Mobile nav toggle
    const toggle = document.querySelector('.organic-toggle'), nav = document.querySelector('.organic-nav');
    toggle.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', String(nav.classList.toggle('open')));
    });
    nav.addEventListener('click', e => {
      if (e.target.closest('a')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });

    // Helper: Procedural inline SVG generator for substituted benzene rings
    function ringSVG(subs = {}) {
      let extra = '';
      if (subs.top) extra += `<line x1="45" y1="14" x2="45" y2="5"/><text x="45" y="3" text-anchor="middle">${subs.top}</text>`;
      if (subs.tr) extra += `<line x1="63.2" y1="24.5" x2="71" y2="20"/><text x="72" y="23" text-anchor="start">${subs.tr}</text>`;
      if (subs.bot) extra += `<line x1="45" y1="56" x2="45" y2="65"/><text x="45" y="74" text-anchor="middle">${subs.bot}</text>`;
      if (subs.tl) extra += `<line x1="26.8" y1="24.5" x2="19" y2="20"/><text x="18" y="23" text-anchor="end">${subs.tl}</text>`;
      return `<svg viewBox="0 0 90 76" aria-hidden="true">
        <polygon points="45,14 63.2,24.5 63.2,45.5 45,56 26.8,45.5 26.8,24.5"/>
        <circle cx="45" cy="35" r="12.5"/>${extra}
      </svg>`;
    }

    // Complete Graph Data with generous spacing & non-overlapping edge curves
    const GRAPHS = {
      aliphatic: {
        width: 1520,
        height: 1120,
        nodes: [
          { id: 'alkyne',      x: 140,  y: 130,  formula: 'RC≡CR′',              name: 'Alkyne' },
          { id: 'alkene',      x: 490,  y: 130,  formula: 'RCH=CHR′',            name: 'Alkene' },
          { id: 'alkane',      x: 920,  y: 90,   formula: 'R–H / R–R',           name: 'Alkane' },
          { id: 'diol',        x: 1310, y: 140,  formula: 'Vicinal Diol',        name: '1,2-Diol' },
          { id: 'allyl_br',    x: 140,  y: 340,  formula: 'Allylic Br',          name: 'Allylic Bromide' },
          { id: 'halo',        x: 490,  y: 420,  formula: 'R–X',                 name: 'Alkyl Halide' },
          { id: 'alcohol',     x: 920,  y: 420,  formula: 'R–OH',                name: 'Alcohol (1°/2°/3°)' },
          { id: 'ether',       x: 1350, y: 340,  formula: 'R–O–R′',              name: 'Ether' },
          { id: 'grignard',    x: 140,  y: 590,  formula: 'R–MgX',               name: 'Grignard Reagent' },
          { id: 'nitrile',     x: 490,  y: 710,  formula: 'R–CN / R–NC',         name: 'Nitrile / Isocyanide' },
          { id: 'carbonyl',    x: 920,  y: 710,  formula: 'R₂C=O / RCHO',        name: 'Aldehyde / Ketone' },
          { id: 'aldol_prod',  x: 1350, y: 630,  formula: 'β-OH / α,β-unsat',    name: 'Aldol / Cannizzaro' },
          { id: 'phthalimide', x: 140,  y: 980,  formula: 'Phthalimide',         name: 'Gabriel Precursor' },
          { id: 'amine',       x: 490,  y: 980,  formula: 'R–NH₂',               name: 'Amine (1°/2°/3°)' },
          { id: 'acid',        x: 920,  y: 1000, formula: 'R–COOH',              name: 'Carboxylic Acid' },
          { id: 'acyl',        x: 1350, y: 860,  formula: 'RCOCl / Ester / Anh', name: 'Acyl Derivatives' },
          { id: 'amide',       x: 1350, y: 1030, formula: 'R–CONH₂',             name: 'Amide' }
        ],
        edges: [
          // Alkyne -> Alkene / Alkane / Carbonyl
          { from: 'alkyne', to: 'alkene', curve: 0, name: 'Lindlar / Birch Reduction', reagent: 'H₂/Pd-CaCO₃ (cis) | Na/liq. NH₃ (trans)', note: 'Lindlar gives cis alkene; dissolving metal (Na or Li / liq. NH₃) gives trans alkene. Terminal alkynes have acidic sp C–H (50% s); NaNH₂ gives alkynide for chain extension with 1° RX.' },
          { from: 'alkyne', to: 'alkane', curve: -95, name: 'Complete Hydrogenation', reagent: 'Excess H₂ / Ni, Pt or Pd', note: 'Saturates both π bonds completely to alkane.' },
          { from: 'alkyne', to: 'carbonyl', curve: -210, name: 'Kucherov Hydration', reagent: 'HgSO₄ / H₂SO₄, H₂O', note: 'Proceeds via enol tautomerism → ketone (ethyne specifically gives ethanal).' },

          // Alkene <-> Alkane / Halo / Alcohol / Diol / Carbonyl
          { from: 'alkene', to: 'alkane', curve: 0, name: 'Catalytic Hydrogenation', reagent: 'H₂ / Ni, Pt or Pd', note: 'Syn addition of H₂ across double bond.' },
          { from: 'alkene', to: 'halo', curve: -55, name: 'HX / Kharasch / X₂ Addn', reagent: 'HX (Mark.) | HBr/peroxide | Br₂/CCl₄', note: 'HX may rearrange; peroxide effect works only with HBr. Br₂/CCl₄ gives anti vicinal dibromide via bromonium ion and decolourises bromine.' },
          { from: 'halo', to: 'alkene', curve: -55, name: 'Dehydrohalogenation (E2)', reagent: 'Alcoholic KOH, heat', note: 'Anti-periplanar β-H elimination; Zaitsev major, bulky base favours Hofmann.' },
          { from: 'alkene', to: 'allyl_br', curve: 0, name: 'Allylic Bromination', reagent: 'NBS / hν', note: 'Selective radical substitution at allylic C–H without adding across double bond.' },
          { from: 'alkene', to: 'alcohol', curve: -50, name: 'Hydration / OMDM / HBO', reagent: 'H₂O/H⁺ | Hg(OAc)₂ | BH₃, H₂O₂/OH⁻', note: 'Acid hydration (rearranges) & OMDM (no rearrangement) give Markovnikov alcohol; Hydroboration–oxidation (syn) gives anti-Markovnikov alcohol.' },
          { from: 'alcohol', to: 'alkene', curve: -50, name: 'Acid Dehydration', reagent: 'Conc. H₂SO₄, 443 K (or Cu/Ag, 573 K for 3°)', note: 'Carbocation stability 3° > 2° > 1°; primary dehydration generally concerted.' },
          { from: 'alkene', to: 'diol', curve: -65, name: 'Syn / Anti Hydroxylation', reagent: 'Cold dil. KMnO₄ or OsO₄ | Peracid; H₃O⁺', note: 'Baeyer reagent (cold dil. alkaline KMnO₄) loses purple colour and forms syn vicinal diol.' },
          { from: 'alkene', to: 'carbonyl', curve: 145, name: 'Reductive Ozonolysis', reagent: '1. O₃; 2. Zn / H₂O or Me₂S', note: 'Cleaves C=C into aldehydes and/or ketones. (Oxidative ozonolysis with H₂O₂ gives carboxylic acids / ketones).' },

          // Alkane <-> Halo
          { from: 'alkane', to: 'halo', curve: -45, name: 'Radical Halogenation', reagent: 'Cl₂ or Br₂ / hν', note: 'Reactivity F₂ > Cl₂ > Br₂ > I₂; bromination is selective 3° > 2° > 1°. (Other alkane reactions: AlCl₃/HCl isomerisation, Cr₂O₃/V₂O₅ aromatisation of C₆+, cracking).' },
          { from: 'halo', to: 'alkane', curve: -45, name: 'Wurtz Coupling', reagent: '2 Na / dry ether', note: 'Forms symmetric even-carbon alkanes (R–R); no methane; mixed RX gives mixtures.' },

          // Halo <-> Alcohol / Grignard / Nitrile / Amine
          { from: 'halo', to: 'alcohol', curve: -45, name: 'Aqueous Hydrolysis', reagent: 'Aqueous KOH (or moist Ag₂O)', note: 'Nucleophilic substitution (SN1 for 3°, SN2 for 1°).' },
          { from: 'alcohol', to: 'halo', curve: -45, name: 'Lucas / PX₃ / Darzens', reagent: 'HCl+ZnCl₂ | PCl₃/PCl₅ | SOCl₂/py', note: 'SOCl₂ preferred (gaseous SO₂ + HCl by-products). Finkelstein (NaI/dry acetone) gives R–I; Swarts (AgF/SbF₃) gives R–F.' },
          { from: 'halo', to: 'grignard', curve: 0, name: 'Grignard Formation', reagent: 'Mg / dry ether', note: 'Moisture sensitive; proton donors immediately quench R–MgX to alkane (R–H).' },
          { from: 'halo', to: 'nitrile', curve: 0, name: 'Cyanation / Isocyanide', reagent: 'KCN → R–CN | AgCN → R–NC', note: 'Ambident nucleophile: ionic KCN attacks via C (adds 1 carbon); covalent AgCN attacks via N.' },
          { from: 'halo', to: 'amine', curve: -120, name: 'Ammonolysis', reagent: 'Excess alcoholic NH₃', note: 'With excess RX, gives successive 2°, 3° amines and quaternary ammonium salts (R₄N⁺X⁻).' },

          // Alcohol <-> Ether / Carbonyl
          { from: 'alcohol', to: 'ether', curve: -42, name: 'Williamson / Dehydration', reagent: 'Na → R–O⁻ + R′X (1°) | H₂SO₄, 413 K', note: 'Williamson is SN2 (1°/Me RX preferred; 3° RX eliminates). 413 K dehydration works for symmetrical 1° ethers.' },
          { from: 'ether', to: 'alcohol', curve: -42, name: 'HI / HBr Cleavage', reagent: '1 eq. HI or HBr (excess → RX + R′X)', note: 'SN2 at less hindered alkyl group; tertiary alkyl group favours SN1.' },
          { from: 'alcohol', to: 'carbonyl', curve: -50, name: 'Mild Oxidation / Cu 573 K', reagent: 'PCC, PDC, anh. CrO₃ | MnO₂ (allylic)', note: '1° alcohol → aldehyde; 2° alcohol → ketone; 3° alcohol resists ordinary oxidation (dehydrates to alkene with Cu/573 K).' },
          { from: 'carbonyl', to: 'alcohol', curve: -50, name: 'Reduction / Grignard Addn', reagent: 'LiAlH₄, NaBH₄, H₂/Ni | R′MgX; H₃O⁺', note: 'Aldehyde → 1°, ketone → 2° alcohol. Grignard: HCHO → 1°, other aldehydes → 2°, ketones → 3° alcohol.' },

          // Grignard -> Alcohol / Acid
          { from: 'grignard', to: 'alcohol', curve: 85, name: 'Nucleophilic Addition', reagent: 'Aldehyde / Ketone / Epoxide; H₃O⁺', note: 'Forms new C–C bond.' },
          { from: 'grignard', to: 'acid', curve: 145, name: 'Carboxylation', reagent: 'CO₂ (dry ice); H₃O⁺', note: 'Adds one carbon to form carboxylic acid.' },

          // Nitrile -> Carbonyl / Acid / Amide / Amine
          { from: 'nitrile', to: 'carbonyl', curve: 0, name: 'Stephen / DIBAL-H / Grignard', reagent: 'SnCl₂/HCl | DIBAL-H | R′MgX; H₃O⁺', note: 'Stephen and DIBAL-H give R–CHO; Grignard addition followed by hydrolysis gives ketone R–COR′.' },
          { from: 'nitrile', to: 'acid', curve: 35, name: 'Complete Hydrolysis', reagent: 'H⁺ or OH⁻, heat; acidify', note: 'Converts –CN completely to –COOH (+1 carbon relative to parent RX).' },
          { from: 'nitrile', to: 'amide', curve: 105, name: 'Partial Hydrolysis', reagent: 'Controlled H₂O / H⁺ (or alk. H₂O₂)', note: 'Stops at primary amide R–CONH₂.' },
          { from: 'nitrile', to: 'amine', curve: 0, name: 'Mendius Reduction', reagent: 'Na / EtOH, LiAlH₄ or H₂ / Ni', note: 'Retains the nitrile carbon to give R–CH₂NH₂.' },

          // Carbonyl -> Alkane / Aldol / Acid
          { from: 'carbonyl', to: 'alkane', curve: 195, name: 'Clemmensen / Wolff–Kishner', reagent: 'Zn(Hg)/HCl | NH₂NH₂, KOH | HI/red P', note: 'Deoxygenates C=O completely to –CH₂– hydrocarbon.' },
          { from: 'carbonyl', to: 'aldol_prod', curve: 0, name: 'Aldol / Cannizzaro / Haloform', reagent: 'Dil. NaOH (α-H) | Conc. NaOH | X₂/OH⁻', note: 'Aldol (α-H): β-OH carbonyl → α,β-unsat. on heating. Cannizzaro (no α-H): disproportionation to RCOO⁻ + RCH₂OH. Haloform (RCOCH₃): RCOO⁻ + CHX₃.' },
          { from: 'carbonyl', to: 'acid', curve: -45, name: 'Tollens / Strong Oxidation', reagent: '[Ag(NH₃)₂]⁺ or KMnO₄ / K₂Cr₂O₇ / HNO₃', note: 'Aldehydes oxidise easily; vigorous ketone oxidation cleaves C–C (Popoff rule: carbonyl stays with smaller alkyl group).' },
          { from: 'alcohol', to: 'acid', curve: 165, name: 'Strong Oxidation (1°)', reagent: 'KMnO₄ / K₂Cr₂O₇ / Jones / HNO₃', note: 'Oxidises 1° alcohols directly to carboxylic acids.' },

          // Acid <-> Acyl / Amide / Alcohol / Alkane / Halo / Amine
          { from: 'acid', to: 'alcohol', curve: 115, name: 'Carboxylic Acid Reduction', reagent: 'LiAlH₄ or BH₃ / THF', note: 'BH₃ selectively reduces –COOH; NaBH₄ does not reduce acids.' },
          { from: 'acid', to: 'alkane', curve: 265, name: 'Soda-lime / Kolbe Electrolysis', reagent: 'NaOH/CaO, heat (−1 C) | Aq. RCOONa', note: 'Soda-lime decarboxylation removes 1 carbon (sodium benzoate → benzene); Kolbe electrolysis couples radicals at anode (favours 1°/2°).' },
          { from: 'acid', to: 'halo', curve: 145, name: 'Hunsdiecker Reaction', reagent: 'RCOOAg, Br₂ / CCl₄, heat', note: 'Decarboxylative bromination: gives RBr (−1 C) + CO₂ + AgBr.' },
          { from: 'acid', to: 'acyl', curve: 0, name: 'Acyl Chloride / Ester / Anh.', reagent: 'SOCl₂ | R′OH/H₂SO₄ | P₂O₅, heat', note: 'Fischer esterification is reversible (ester O comes from alcohol). Also HVZ (Br₂/red P; H₂O) gives α-halo acid RCHXCOOH; NaHCO₃ gives CO₂ effervescence.' },
          { from: 'acyl', to: 'carbonyl', curve: 0, name: 'Rosenmund / R′₂Cd / DIBAL-H', reagent: 'H₂/Pd–BaSO₄ | R′₂Cd | DIBAL-H', note: 'HCHO cannot be made by Rosenmund (HCOCl unstable). Ordinary Grignard over-adds to acid chlorides.' },
          { from: 'acid', to: 'amide', curve: 0, name: 'Amide Formation', reagent: 'NH₃ → ammonium salt; heat', note: 'Dehydrates ammonium carboxylate to primary amide.' },
          { from: 'amide', to: 'amine', curve: 85, name: 'LiAlH₄ / Hofmann Bromamide', reagent: 'LiAlH₄ (same C) | Br₂ + 4 NaOH (−1 C)', note: 'LiAlH₄ reduces C=O to CH₂ (same C count); Hofmann bromamide degrades RCONH₂ to RNH₂ with 1 fewer carbon.' },
          { from: 'phthalimide', to: 'amine', curve: 0, name: 'Gabriel Phthalimide Synthesis', reagent: '1. KOH; 2. RX (SN2); 3. NaOH', note: 'Yields pure 1° aliphatic amines; does not work with aryl, vinyl, 3°, or bridgehead halides.' }
        ]
      },

      aromatic: {
        width: 1500,
        height: 1060,
        nodes: [
          { id: 'ethyne',    x: 130,  y: 140, formula: '3 HC≡CH',           name: 'Ethyne' },
          { id: 'benzene',   x: 470,  y: 280, svg: ringSVG(),               name: 'Benzene' },
          { id: 'sulfonic',  x: 130,  y: 360, svg: ringSVG({ top: 'SO₃H' }), name: 'Benzenesulfonic Acid' },
          { id: 'haloarene', x: 470,  y: 620, svg: ringSVG({ top: 'X' }),    name: 'Haloarene (Ar–X)' },
          { id: 'cumene',    x: 130,  y: 640, svg: ringSVG({ top: 'CH(CH₃)₂' }), name: 'Cumene' },
          { id: 'phenol',    x: 470,  y: 940, svg: ringSVG({ top: 'OH' }),   name: 'Phenol' },
          { id: 'salicyl',   x: 130,  y: 940, svg: ringSVG({ top: 'OH', tr: 'CHO/COOH' }), name: 'Salicylaldehyde / Acid' },
          { id: 'toluene',   x: 880,  y: 110, svg: ringSVG({ top: 'CH₃' }),  name: 'Toluene / Alkylbenzene' },
          { id: 'benzald',   x: 1330, y: 110, svg: ringSVG({ top: 'CHO' }),  name: 'Benzaldehyde' },
          { id: 'acetoph',   x: 880,  y: 290, svg: ringSVG({ top: 'COR' }),  name: 'Aryl Ketone' },
          { id: 'benzoic',   x: 1330, y: 310, svg: ringSVG({ top: 'COOH' }), name: 'Benzoic Acid' },
          { id: 'nitro',     x: 880,  y: 480, svg: ringSVG({ top: 'NO₂' }),  name: 'Nitrobenzene' },
          { id: 'aniline',   x: 880,  y: 720, svg: ringSVG({ top: 'NH₂' }),  name: 'Aniline' },
          { id: 'diazo',     x: 1330, y: 720, svg: ringSVG({ top: 'N₂⁺Cl⁻' }), name: 'Diazonium Salt' },
          { id: 'azodye',    x: 1330, y: 970, formula: 'Ar–N=N–Ar′',        name: 'Azo Dyes (Phenol: Oranze, Aniline: Yellow)' }
        ],
        edges: [
          // Benzene prep & EAS
          { from: 'ethyne', to: 'benzene', curve: 0, name: 'Cyclic Trimerisation', reagent: 'Red-hot Fe tube, 873 K', note: 'Propyne similarly gives mesitylene (1,3,5-trimethylbenzene).' },
          { from: 'benzene', to: 'sulfonic', curve: -45, name: 'Sulfonation', reagent: 'Oleum (H₂SO₄ + SO₃)', note: 'Reversible; desulfonation back to benzene occurs with dilute acid / steam.' },
          { from: 'sulfonic', to: 'benzene', curve: -45, name: 'Desulfonation', reagent: 'Dilute H₂SO₄ / steam, heat', note: 'Removes –SO₃H group cleanly.' },
          { from: 'benzene', to: 'haloarene', curve: -45, name: 'EAS Halogenation', reagent: 'X₂ / FeX₃ (dark, cold)', note: 'Halogens deactivate (−I) yet direct ortho/para (+M).' },
          { from: 'benzene', to: 'toluene', curve: -40, name: 'Friedel–Crafts Alkylation', reagent: 'RX / AlCl₃', note: 'Carbocation intermediate may rearrange; fails on strongly deactivated rings (NO₂) or aniline.' },
          { from: 'benzene', to: 'acetoph', curve: 0, name: 'Friedel–Crafts Acylation', reagent: 'RCOCl / AlCl₃ (acylium RCO⁺)', note: 'No rearrangement; stops at monoacylation.' },
          { from: 'benzene', to: 'benzald', curve: -135, name: 'Gattermann–Koch', reagent: 'CO + HCl / AlCl₃, CuCl', note: 'Formylates benzene directly to benzaldehyde.' },
          { from: 'benzene', to: 'nitro', curve: 25, name: 'Nitration', reagent: 'Conc. HNO₃ + conc. H₂SO₄ (NO₂⁺)', note: 'NO₂ is strongly deactivating and meta-directing.' },

          // Haloarene conversions
          { from: 'haloarene', to: 'phenol', curve: -40, name: 'Dow Process', reagent: 'NaOH, 623 K, 300 atm; H⁺', note: 'Proceeds via benzyne pathway. (Also Fittig: 2 ArX + Na → Ar–Ar; Wurtz–Fittig: ArX + RX + Na → Ar–R; Ullmann: 2 ArI + Cu → Ar–Ar + CuI).' },

          // Phenol prep & reactions
          { from: 'cumene', to: 'phenol', curve: 0, name: 'Cumene Process', reagent: 'O₂ → cumene hydroperoxide; H⁺', note: 'Commercial synthesis yielding phenol + acetone.' },
          { from: 'phenol', to: 'benzene', curve: -115, name: 'Zn Dust Distillation', reagent: 'Zn dust, heat', note: 'Deoxygenates phenol to benzene.' },
          { from: 'phenol', to: 'salicyl', curve: 0, name: 'Reimer–Tiemann / Kolbe', reagent: 'CHCl₃/NaOH | CCl₄/OH⁻ or CO₂/NaOH', note: 'Reimer–Tiemann uses dichlorocarbene (:CCl₂) to give salicylaldehyde; Kolbe–Schmitt gives salicylic acid (→ aspirin with Ac₂O).' },

          // Toluene -> Benzaldehyde / Benzoic acid
          { from: 'toluene', to: 'benzald', curve: 0, name: 'Etard / CrO₃-Ac₂O / Cl₂-hν', reagent: 'CrO₂Cl₂/CS₂ | CrO₃/Ac₂O | Cl₂/hν, H₂O', note: 'Stops oxidation at the aldehyde stage.' },
          { from: 'toluene', to: 'benzoic', curve: 35, name: 'Side-Chain Oxidation', reagent: 'Alkaline KMnO₄, heat; H⁺', note: 'Requires at least one benzylic H; oxidises any alkyl side chain all the way to –COOH.' },

          // Nitro -> Aniline -> Diazonium -> Everything
          { from: 'nitro', to: 'aniline', curve: 0, name: 'Nitro Reduction', reagent: 'Fe/HCl, Sn/HCl, Zn/HCl, H₂/Ni or LiAlH₄', note: 'Fe/HCl is preferred industrially (FeCl₂ hydrolyses to regenerate HCl).' },
          { from: 'aniline', to: 'diazo', curve: 0, name: 'Diazotisation', reagent: 'NaNO₂ + 2 HCl, 273–278 K', note: 'Must stay cold (0–5 °C). Other aniline reactions: Br₂ water → 2,4,6-tribromoaniline (white ppt); Ac₂O protection → para-bromo/nitroaniline.' },

          // Diazonium Hub
          { from: 'diazo', to: 'haloarene', curve: 55, name: 'Sandmeyer / Gattermann / Balz / --', reagent: 'Cu2X2/HX | Cu/HX | HBF₄, heat (ArF) | KI (ArI)', note: 'Replaces –N₂⁺ with Cl, Br, I, F (or –CN via CuCN) with N₂ gas evolution.' },
          { from: 'diazo', to: 'phenol', curve: 120, name: 'Diazonium Hydrolysis', reagent: 'Warm H₂O', note: 'Clean laboratory route to phenol.' },
          { from: 'diazo', to: 'benzene', curve: 195, name: 'Reductive Deamination', reagent: 'H₃PO₂ or CH₃CH₂OH', note: 'Removes –N₂⁺ completely (useful for meta-disubstituted syntheses via aniline).' },
          { from: 'diazo', to: 'azodye', curve: 0, name: 'Azo Coupling', reagent: 'Phenol (pH 9–10) | Aniline (pH 4–5)', note: 'Electrophilic attack by ArN₂⁺; retains N=N bridge to form brightly coloured azo dyes (orange with phenol, yellow with aniline).' }
        ]
      },

      glucose: {
        width: 1080,
        height: 640,
        nodes: [
          { id: 'glu',          x: 240, y: 320, formula: 'CHO–(CHOH)₄–CH₂OH',       name: 'D-Glucose (Aldohexose)' },
          { id: 'hexane',       x: 780, y: 75,  formula: 'CH₃–(CH₂)₄–CH₃',          name: 'n-Hexane' },
          { id: 'oxime',        x: 780, y: 175, formula: 'CH=NOH–(CHOH)₄–CH₂OH',    name: 'Glucose Oxime' },
          { id: 'cyanohydrin',  x: 780, y: 275, formula: 'NC–CH(OH)–(CHOH)₄–CH₂OH', name: 'Glucose Cyanohydrin' },
          { id: 'gluconic',     x: 780, y: 375, formula: 'COOH–(CHOH)₄–CH₂OH',      name: 'Gluconic Acid' },
          { id: 'saccharic',    x: 780, y: 475, formula: 'COOH–(CHOH)₄–COOH',       name: 'Saccharic (Glucaric) Acid' },
          { id: 'pentaacetate', x: 780, y: 575, formula: 'CHO–(CHOAc)₄–CH₂OAc',     name: 'Glucose Pentaacetate' }
        ],
        edges: [
          { from: 'glu', to: 'hexane', curve: -35, name: 'Prolonged HI Reduction', reagent: 'HI / red P, prolonged heat', note: 'Proves all six carbon atoms are linked in a straight unbranched chain.' },
          { from: 'glu', to: 'oxime', curve: -18, name: 'Oxime Formation', reagent: 'NH₂OH', note: 'Confirms presence of a carbonyl (>C=O) group.' },
          { from: 'glu', to: 'cyanohydrin', curve: -6, name: 'Cyanohydrin Formation', reagent: 'HCN', note: 'Confirms carbonyl group; product has 5 chiral centres.' },
          { from: 'glu', to: 'gluconic', curve: 6, name: 'Mild Oxidation', reagent: 'Br₂ water', note: 'Oxidises only –CHO to –COOH, proving the carbonyl is an aldehyde.' },
          { from: 'glu', to: 'saccharic', curve: 18, name: 'Strong Oxidation', reagent: 'Conc. HNO₃', note: 'Oxidises both –CHO and primary –CH₂OH to dicarboxylic acid.' },
          { from: 'glu', to: 'pentaacetate', curve: 35, name: 'Acetylation', reagent: 'Acetic anhydride (Ac₂O)', note: 'Confirms the presence of five –OH groups (4 chiral centres open-chain, 5 cyclic α/β anomers).' }
        ]
      }
    };

    // Graph Engine
    const shell = document.getElementById('graph-shell');
    const viewport = document.getElementById('graph-viewport');
    const canvas = document.getElementById('graph-canvas');
    const inspector = document.getElementById('graph-inspector');
    const searchInput = document.getElementById('graph-search');
    const zoomLabel = document.getElementById('zoom-label');
    const fsBtn = document.getElementById('graph-fullscreen');

    let currentMapKey = 'aliphatic';
    let selectedNodeId = null;
    let selectedEdgeIdx = null;
    let zoomLevel = 0.85; // Start slightly zoomed out so broad network fits comfortably

    function applyZoom() {
      const map = GRAPHS[currentMapKey];
      canvas.style.width = map.width + 'px';
      canvas.style.height = map.height + 'px';
      canvas.style.transform = `scale(${zoomLevel})`;
      zoomLabel.textContent = `Zoom: ${Math.round(zoomLevel * 100)}%`;
    }

    function getNode(map, id) {
      return map.nodes.find(n => n.id === id);
    }

    function computeCurve(from, to, curve) {
      const mx = (from.x + to.x) / 2;
      const my = (from.y + to.y) / 2;
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const cx = mx + nx * curve;
      const cy = my + ny * curve;
      const lx = 0.25 * from.x + 0.5 * cx + 0.25 * to.x;
      const ly = 0.25 * from.y + 0.5 * cy + 0.25 * to.y;
      return {
        d: `M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`,
        lx,
        ly
      };
    }

    function renderGraph() {
      const map = GRAPHS[currentMapKey];
      const query = searchInput.value.trim().toLowerCase();
      applyZoom();

      let svgPaths = `
        <defs>
          <marker id="arrow-default" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#7a8fa6"/>
          </marker>
          <marker id="arrow-out" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#1d5bbf"/>
          </marker>
          <marker id="arrow-in" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#0d7a5f"/>
          </marker>
          <marker id="arrow-active" viewBox="0 0 10 10" refX="28" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#d95d1e"/>
          </marker>
        </defs>`;

      let pillsHtml = '';
      const activeNodes = new Set();
      const outNodes = new Set();
      const inNodes = new Set();

      if (selectedNodeId) activeNodes.add(selectedNodeId);
      if (selectedEdgeIdx !== null && map.edges[selectedEdgeIdx]) {
        activeNodes.add(map.edges[selectedEdgeIdx].from);
        activeNodes.add(map.edges[selectedEdgeIdx].to);
      }

      map.edges.forEach((edge, idx) => {
        const from = getNode(map, edge.from);
        const to = getNode(map, edge.to);
        if (!from || !to) return;
        const { d, lx, ly } = computeCurve(from, to, edge.curve || 0);

        const matchesSearch = query && (
          edge.name.toLowerCase().includes(query) ||
          edge.reagent.toLowerCase().includes(query) ||
          edge.note.toLowerCase().includes(query)
        );

        let cls = '';
        let marker = 'url(#arrow-default)';
        if (selectedEdgeIdx === idx || matchesSearch) {
          cls = 'is-active-edge';
          marker = 'url(#arrow-active)';
        } else if (selectedNodeId) {
          if (edge.from === selectedNodeId) {
            cls = 'is-out';
            marker = 'url(#arrow-out)';
            outNodes.add(edge.to);
          } else if (edge.to === selectedNodeId) {
            cls = 'is-in';
            marker = 'url(#arrow-in)';
            inNodes.add(edge.from);
          }
        }

        svgPaths += `
          <g class="edge-group ${cls}" data-edge="${idx}">
            <path class="edge-hit" d="${d}"/>
            <path class="edge-path" d="${d}" marker-end="${marker}"/>
          </g>`;

        pillsHtml += `
          <div class="edge-pill ${cls}" data-edge="${idx}" style="left:${lx}px;top:${ly}px">
            <b>${edge.name}</b>
            <span>${edge.reagent}</span>
          </div>`;
      });

      const nodesHtml = map.nodes.map(node => {
        const matchesNodeSearch = query && (
          (node.formula && node.formula.toLowerCase().includes(query)) ||
          node.name.toLowerCase().includes(query)
        );
        let cls = '';
        if (activeNodes.has(node.id) || matchesNodeSearch) cls = 'is-selected';
        else if (outNodes.has(node.id)) cls = 'is-neighbor-out';
        else if (inNodes.has(node.id)) cls = 'is-neighbor-in';

        return `
          <div class="mol-node ${cls}" data-node="${node.id}" style="left:${node.x}px;top:${node.y}px">
            ${node.svg ? node.svg : `<div class="node-formula">${node.formula}</div>`}
            <div class="node-name">${node.name}</div>
          </div>`;
      }).join('');

      const hasSelection = Boolean(selectedNodeId || selectedEdgeIdx !== null || query);
      canvas.classList.toggle('has-selection', hasSelection);
      canvas.innerHTML = `<svg class="graph-edges">${svgPaths}</svg>${pillsHtml}${nodesHtml}`;
      renderInspector();
    }

    function renderInspector() {
      const map = GRAPHS[currentMapKey];

      if (selectedEdgeIdx !== null && map.edges[selectedEdgeIdx]) {
        const edge = map.edges[selectedEdgeIdx];
        const from = getNode(map, edge.from);
        const to = getNode(map, edge.to);
        inspector.innerHTML = `
          <span class="inspector-badge">Selected Reaction</span>
          <h3 class="inspector-title">${edge.name}</h3>
          <div class="rx-box active">
            <div class="rx-box-head">${from.name} → ${to.name}</div>
            <div class="rx-box-reag">Reagents / Conditions: ${edge.reagent}</div>
            <div class="rx-box-note">${edge.note}</div>
          </div>
          <p style="font-size:12px;color:var(--muted)">Click either molecule below to explore its full network:</p>
          <button class="graph-btn" type="button" onclick="selectNode('${from.id}')">Focus ${from.name}</button>
          <button class="graph-btn" type="button" onclick="selectNode('${to.id}')">Focus ${to.name}</button>
        `;
        return;
      }

      if (selectedNodeId) {
        const node = getNode(map, selectedNodeId);
        const incoming = map.edges.map((e, i) => ({ ...e, i })).filter(e => e.to === selectedNodeId);
        const outgoing = map.edges.map((e, i) => ({ ...e, i })).filter(e => e.from === selectedNodeId);

        inspector.innerHTML = `
          <span class="inspector-badge">Selected Functional Group</span>
          <h3 class="inspector-title">${node.name} ${node.formula ? `(${node.formula})` : ''}</h3>
          <p style="font-size:12px;color:var(--muted);margin-bottom:8px">
            <strong>${incoming.length}</strong> preparation(s) &bull; <strong>${outgoing.length}</strong> reaction(s)
          </p>
          ${outgoing.length ? `<h4 style="margin:8px 0 4px;color:var(--accent-out);font-size:12.5px">Reactions (Outgoing)</h4>` : ''}
          ${outgoing.map(e => `
            <div class="rx-box out" onclick="selectEdge(${e.i})">
              <div class="rx-box-head">${e.name} → ${getNode(map, e.to).name}</div>
              <div class="rx-box-reag">${e.reagent}</div>
              <div class="rx-box-note">${e.note}</div>
            </div>`).join('')}
          ${incoming.length ? `<h4 style="margin:10px 0 4px;color:var(--accent-in);font-size:12.5px">Preparations (Incoming)</h4>` : ''}
          ${incoming.map(e => `
            <div class="rx-box in" onclick="selectEdge(${e.i})">
              <div class="rx-box-head">${getNode(map, e.from).name} → ${e.name}</div>
              <div class="rx-box-reag">${e.reagent}</div>
              <div class="rx-box-note">${e.note}</div>
            </div>`).join('')}
        `;
        return;
      }

      inspector.innerHTML = `
        <span class="inspector-badge">Reaction Inspector</span>
        <h3 class="inspector-title">Select a Node or Arrow</h3>
        <p>Every reaction arrow embeds its reagents and conditions directly on the graph. Select any node (e.g. <strong>Alkene</strong>, <strong>Alcohol</strong>, <strong>Diazonium Salt</strong>) to isolate its incoming and outgoing pathways and read stereochemistry, selectivity, and mechanism notes here.</p>
        <p style="font-size:12px;color:var(--muted)">Tip: Click <strong>⛶ Full Screen</strong> in the top bar for a full-viewport workspace with the Reaction Inspector side-by-side.</p>
      `;
    }

    window.selectNode = function(id) {
      selectedEdgeIdx = null;
      selectedNodeId = (selectedNodeId === id) ? null : id;
      renderGraph();
    };

    window.selectEdge = function(idx) {
      selectedNodeId = null;
      selectedEdgeIdx = (selectedEdgeIdx === idx) ? null : idx;
      renderGraph();
    };

    canvas.addEventListener('click', e => {
      const nodeEl = e.target.closest('.mol-node');
      if (nodeEl) {
        selectNode(nodeEl.dataset.node);
        return;
      }
      const edgeEl = e.target.closest('[data-edge]');
      if (edgeEl) {
        selectEdge(Number(edgeEl.dataset.edge));
      }
    });

    document.querySelectorAll('.graph-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.graph-tab').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentMapKey = btn.dataset.map;
        selectedNodeId = null;
        selectedEdgeIdx = null;
        zoomLevel = (currentMapKey === 'glucose') ? 1.0 : 0.85;
        renderGraph();
      });
    });

    document.querySelectorAll('[data-jump-map]').forEach(link => {
      link.addEventListener('click', () => {
        const targetMap = link.dataset.jumpMap;
        const tab = document.querySelector(`.graph-tab[data-map="${targetMap}"]`);
        if (tab) tab.click();
      });
    });

    document.getElementById('zoom-in').addEventListener('click', () => {
      zoomLevel = Math.min(1.5, +(zoomLevel + 0.1).toFixed(2));
      applyZoom();
    });

    document.getElementById('zoom-out').addEventListener('click', () => {
      zoomLevel = Math.max(0.55, +(zoomLevel - 0.1).toFixed(2));
      applyZoom();
    });

    document.getElementById('graph-reset').addEventListener('click', () => {
      selectedNodeId = null;
      selectedEdgeIdx = null;
      searchInput.value = '';
      zoomLevel = (currentMapKey === 'glucose') ? 1.0 : 0.85;
      renderGraph();
    });

    searchInput.addEventListener('input', () => {
      selectedNodeId = null;
      selectedEdgeIdx = null;
      renderGraph();
    });

    // Full Screen Toggle (Hybrid Native Fullscreen + CSS Fixed Fallback)
    function updateFullscreenUI(active) {
      shell.classList.toggle('is-fullscreen', active);
      document.body.style.overflow = active ? 'hidden' : '';
      fsBtn.textContent = active ? '✕ Exit Full Screen' : '⛶ Full Screen';
      if (active && zoomLevel < 0.95) {
        zoomLevel = 0.95;
        applyZoom();
      }
    }

    fsBtn.addEventListener('click', async () => {
      const isCurrentlyFs = Boolean(document.fullscreenElement) || shell.classList.contains('is-fullscreen');
      if (!isCurrentlyFs) {
        try {
          if (shell.requestFullscreen) {
            await shell.requestFullscreen();
          }
          updateFullscreenUI(true);
        } catch {
          updateFullscreenUI(true);
        }
      } else {
        if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen().catch(() => {});
        }
        updateFullscreenUI(false);
      }
    });

    document.addEventListener('fullscreenchange', () => {
      if (!document.fullscreenElement) {
        updateFullscreenUI(false);
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && shell.classList.contains('is-fullscreen')) {
        updateFullscreenUI(false);
      }
    });

    renderGraph();
