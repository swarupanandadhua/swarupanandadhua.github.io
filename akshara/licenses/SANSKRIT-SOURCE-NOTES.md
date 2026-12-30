# Source notes: three Sanskrit readers

These are structured conversions of the supplied TXT files. The original files remain beside their JSON versions. No passage has been imported to fill a gap, and the JSON is not presented as a critical edition. Group titles are editorial navigation labels unless also present as heading entries in the source.

| Supplied source | Reader data | Coverage |
| --- | --- | --- |
| `manu_smriti.txt` | `manu_smriti.json` | Twelve chapters; 2,688 verse records, four attached padaccheda blocks, and one separate gloss block. |
| `kautilya_artha_shastra.txt` | `kautilya_artha_shastra_01.json` through `kautilya_artha_shastra_15.json` | Fifteen books; 5,823 numbered records and 178 headings. Of the numbered records, 739 are metrical half-line records, rather than that many complete verses. |
| `shri_parashurama_kalpasutram.txt` | `shri_parashurama_kalpasutram.json` | The contents and all 18 khaṇḍas across the supplied two parts; 535 blocks in all, of which 459 have dotted references. |

## Manusmṛti numbering and annotations

- The parenthesized texts for 1.1–1.4 are attached to a verse only when the source reference matches exactly. Outer parentheses and Bengali inline glosses are retained. The separate Bengali/Hindi grammatical glossary following 1.5 is an adjacent text block with a `related_number` field, not a reconstructed padaccheda.
- The source prints 3.168 twice with different text and omits the label 3.178; it also repeats 4.104 in place of a label 4.105. Chapter 7 repeats 7.87 and 7.207–209 and has other irregular sequencing. Chapter 8 has two 8.38 labels and no label 8.37. These are numbering observations, not claims of missing textual content.
- The supplied 7.255 is between 7.224 and 7.226. Another witness identifies the verse beginning *tatra bhuktvā punaḥ* as [7.225](https://vishvasa.github.io/kalpAntaram/dharmaH/smRtiH/manuH/sarva-prastutiH/07/). The source chapter ends at 7.226; the isolated 7.255 label does not imply an absent run of 7.227–254. No original references were silently changed.

## Kauṭilīya Arthaśāstra

- The dots and suffixes in printed references are preserved. The leading reference is moved to the `number` field. Continuation lines and the source's English headings are retained; `ab` and `chd` are displayed as individually labeled metrical halves. Other suffixed segments are not assumed to be metrical.
- The record labeled `04.4.46` occurs between `05.1.45` and `05.1.47` in the supplied file, so it stays in book 5 in source order. Duplicates such as `07.18.41ab`/`chd` and `14.3.77chd`/`14.3.85` remain distinct records. For comparison, [GRETIL's transliteration](https://www.gretil.uni-goettingen.de/gretil/corpustei/transformations/html/sa_kauTilya-arthazAstra.htm) uses a Kangle-based reference system, but its spellings and editorial conventions were not imposed on this file.

## Paraśurāma Kalpasūtram

- The first part contains khaṇḍas 1–10. The second part explicitly calls itself a pariśiṣṭa (appendix) and contains khaṇḍas 11–18. Both parts and their colophons are preserved. See the [matching two-part Sanskrit Documents text](https://sanskritdocuments.org/doc_vishhnu/parashurAmakalpasUtram.html) for comparison; editions do not always group or number the material identically.
- Dotted references label sūtras, including prose. Clearly lineated verses and short verse quotations have a verse display; mixed prose and quotation blocks preserve their source boundaries. The display classification is not a full metrical analysis.

## Preservation check

For the Manusmṛti and Kalpasūtram, flattening groups and re-inserting the four Manusmṛti annotation blocks reproduced every original nonblank block in order. For the Arthaśāstra, re-inserting each original reference reproduced every original nonblank line in order after normalizing whitespace. The original TXT files retain their original whitespace and line endings.
