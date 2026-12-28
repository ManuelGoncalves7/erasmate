/* Cover pictures: a real photo on top of a generated SVG drawing. If the photo fails to load, the drawing shows. */
import { PHOTO_ALIAS, PHOTOS } from '../data/photos.js';

let artN = 0;

function drawing(kind) {
  const id = 'a' + ++artN;
  const g = (c1, c2, dir = 'v') =>
    `<linearGradient id="${id}${dir}" x1="0" y1="0" x2="${dir === 'h' ? 1 : 0}" y2="${dir === 'h' ? 0 : 1}"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;
  const sky = (c1, c2) => `<defs>${g(c1, c2)}</defs><rect width="400" height="240" fill="url(#${id}v)"/>`;
  let s;
  switch (kind) {
    case 'mountain':
    case 'lake':
    case 'hike':
      s =
        sky('#AFC8FF', '#EAF1FF') +
        '<circle cx="312" cy="62" r="26" fill="#FFE2A0"/>' +
        '<path d="M0 160 L70 92 L120 130 L190 60 L260 128 L310 88 L400 150 V240 H0Z" fill="#9DB4EE"/>' +
        '<path d="M190 60 L170 80 L182 78 L190 86 L198 76 L210 80Z M70 92 L58 104 L70 102 L80 108Z" fill="#fff" opacity=".9"/>' +
        '<path d="M0 178 L60 130 L120 165 L200 112 L280 160 L340 128 L400 168 V240 H0Z" fill="#5C80D8"/>' +
        (kind === 'hike'
          ? '<path d="M0 200 C100 170 220 215 400 185 V240 H0Z" fill="#3E9C72"/><path d="M60 240 C120 215 170 225 230 200" stroke="#F6E6C2" stroke-width="5" fill="none" stroke-dasharray="10 8"/>'
          : '<rect y="186" width="400" height="54" fill="#5E8DF2"/><path d="M30 200h60M150 214h90M280 204h70M90 226h80" stroke="#A9C3FF" stroke-width="2.5" stroke-linecap="round"/>' +
            (kind === 'lake'
              ? '<ellipse cx="205" cy="190" rx="38" ry="9" fill="#2F7A5A"/><rect x="198" y="160" width="14" height="26" fill="#F5EFE6"/><path d="M195 162 L205 146 L215 162Z" fill="#D9734E"/><rect x="216" y="172" width="16" height="14" fill="#F5EFE6"/><path d="M214 174 L224 165 L234 174Z" fill="#D9734E"/>'
              : '')) +
        '<path d="M18 200 l10 -26 l10 26Z M40 204 l8 -20 l8 20Z M352 196 l10 -28 l10 28Z M374 200 l8 -20 l8 20Z" fill="#2F6E58"/>';
      break;
    case 'city':
      s =
        sky('#FFD3B8', '#FFF0E4') +
        '<circle cx="90" cy="70" r="30" fill="#FFB98A" opacity=".8"/>' +
        '<g fill="#3B5592"><rect x="10" y="120" width="44" height="120"/><rect x="60" y="92" width="36" height="148"/><rect x="104" y="132" width="50" height="108"/><rect x="232" y="104" width="40" height="136"/><rect x="280" y="130" width="54" height="110"/><rect x="342" y="96" width="48" height="144"/></g>' +
        '<g fill="#25396A"><rect x="160" y="70" width="64" height="170"/><path d="M160 70 L192 40 L224 70Z"/></g>' +
        '<g fill="#FFD48A">' +
        Array.from(
          { length: 22 },
          (_, i) =>
            `<rect x="${[18, 32, 68, 80, 112, 130, 170, 186, 202, 240, 254, 290, 310, 350, 368, 18, 68, 112, 202, 290, 350, 240][i]}" y="${[132, 150, 104, 128, 146, 168, 92, 112, 132, 120, 150, 146, 170, 112, 136, 180, 160, 190, 170, 196, 176, 190][i]}" width="7" height="9" rx="1"/>`,
        ).join('') +
        '</g>' +
        '<rect y="226" width="400" height="14" fill="#1C2C55"/>';
      break;
    case 'castle':
      s =
        sky('#BFD9FF', '#F1F6FF') +
        '<circle cx="330" cy="60" r="22" fill="#FFE2A0"/>' +
        '<path d="M0 240 V170 C80 120 150 96 210 96 C280 96 340 130 400 160 V240Z" fill="#5DBB8C"/><path d="M0 240 V196 C90 170 160 150 220 150 C300 150 350 176 400 190 V240Z" fill="#46A276"/>' +
        '<g fill="#F2EADF"><rect x="170" y="62" width="76" height="40"/><rect x="226" y="34" width="22" height="68"/>' +
        '<path d="M170 62h8v-8h8v8h8v-8h8v8h8v-8h8v8h8v-8h8v8h4v4h-76z"/><path d="M226 34h5v-6h5v6h4v-6h4v6h4v4h-22z"/></g>' +
        '<path d="M237 28v-16l14 5-14 5" fill="#E3687B" stroke="#C9C1B5" stroke-width="1.2"/><rect x="198" y="80" width="10" height="16" rx="5" fill="#B9AE9F"/>' +
        '<g>' +
        [
          [30, 200],
          [64, 206],
          [98, 196],
          [290, 204],
          [324, 198],
          [358, 206],
          [130, 210],
          [256, 212],
        ]
          .map(
            ([x, y]) =>
              `<rect x="${x}" y="${y}" width="26" height="22" fill="#FFF6EA"/><path d="M${x - 3} ${y} L${x + 13} ${y - 13} L${x + 29} ${y}Z" fill="#DB7C57"/>`,
          )
          .join('') +
        '</g>';
      break;
    case 'river':
      s =
        sky('#FFC9A8', '#FFE9D9') +
        '<circle cx="300" cy="96" r="34" fill="#FFA978" opacity=".85"/>' +
        '<g fill="#5B5F9E"><rect x="20" y="110" width="40" height="60"/><path d="M14 110 L40 84 L66 110Z"/><rect x="80" y="96" width="120" height="74"/><path d="M128 96 a12 12 0 0 1 24 0Z"/><rect x="136" y="58" width="8" height="40"/><path d="M130 62 L140 42 L150 62Z"/><rect x="216" y="120" width="60" height="50"/><rect x="290" y="112" width="40" height="58"/><rect x="340" y="124" width="56" height="46"/></g>' +
        '<rect y="166" width="400" height="74" fill="#4C6FC2"/>' +
        '<rect y="150" width="400" height="9" fill="#3D4F86"/>' +
        [0, 1, 2, 3, 4]
          .map(
            i =>
              `<rect x="${i * 84 + 6}" y="150" width="9" height="22" fill="#3D4F86"/><path d="M${i * 84 + 15} 172 Q${i * 84 + 51} 146 ${i * 84 + 90} 172" stroke="#3D4F86" stroke-width="6" fill="none"/>`,
          )
          .join('') +
        '<path d="M40 200h50M160 214h70M290 204h60M100 228h60" stroke="#8FB0FF" stroke-width="2.5" stroke-linecap="round"/>';
      break;
    case 'sea':
      s =
        sky('#9FD3FF', '#E9F6FF') +
        '<circle cx="80" cy="64" r="26" fill="#FFE29A"/>' +
        '<path d="M220 150 C260 110 300 104 340 116 C370 124 390 136 400 140 V160 H220Z" fill="#79B98F"/>' +
        '<g>' +
        [
          [250, 128],
          [272, 120],
          [296, 116],
          [318, 120],
          [340, 126],
          [362, 132],
        ]
          .map(
            ([x, y], i) =>
              `<rect x="${x}" y="${y}" width="16" height="${160 - y}" fill="${['#FFF3E0', '#FFE0C2', '#FFF', '#FFD9C9', '#FFF3E0', '#FFE7B8'][i]}"/><path d="M${x - 2} ${y} L${x + 8} ${y - 7} L${x + 18} ${y}Z" fill="#D9734E"/>`,
          )
          .join('') +
        '</g>' +
        '<rect y="156" width="400" height="84" fill="#3E8FD8"/><path d="M0 170 C40 164 80 176 120 170 S200 164 240 170 S320 176 400 168" stroke="#8CC6FF" stroke-width="3" fill="none"/><path d="M0 200 C50 194 100 206 150 200 S250 194 300 200 S370 206 400 200" stroke="#8CC6FF" stroke-width="3" fill="none"/>' +
        '<path d="M120 182 h44 l-8 10 h-28Z" fill="#fff"/><path d="M142 182 V150 L162 178Z" fill="#fff"/>';
      break;
    case 'night':
    case 'party':
      s =
        sky('#1A2352', '#3A2F78') +
        Array.from(
          { length: 26 },
          (_, i) =>
            `<circle cx="${(i * 73) % 400}" cy="${((i * 37) % 110) + 8}" r="${i % 3 ? 1.2 : 1.8}" fill="#fff" opacity="${0.4 + (i % 4) / 6}"/>`,
        ).join('') +
        '<circle cx="330" cy="54" r="20" fill="#FFF1C9"/><circle cx="338" cy="48" r="18" fill="#2A2864"/>' +
        (kind === 'party'
          ? '<path d="M120 0 L80 240 H130Z" fill="#E3687B" opacity=".25"/><path d="M280 0 L260 240 H320Z" fill="#497BFA" opacity=".3"/><path d="M200 0 L170 240 H230Z" fill="#4BBF8A" opacity=".22"/>' +
            '<g fill="#0E1433">' +
            Array.from(
              { length: 16 },
              (_, i) =>
                `<circle cx="${12 + i * 26}" cy="${208 - (i % 3) * 6}" r="13"/><rect x="${i * 26}" y="${214 - (i % 3) * 6}" width="24" height="40" rx="10"/>`,
            ).join('') +
            '</g>'
          : '<g fill="#10173A"><rect x="0" y="130" width="60" height="110"/><rect x="66" y="100" width="44" height="140"/><rect x="116" y="146" width="70" height="94"/><rect x="192" y="116" width="48" height="124"/><rect x="246" y="140" width="64" height="100"/><rect x="316" y="104" width="84" height="136"/></g>' +
            '<g>' +
            Array.from(
              { length: 30 },
              (_, i) =>
                `<rect x="${[8, 22, 40, 74, 92, 74, 124, 146, 166, 200, 222, 200, 256, 278, 296, 326, 350, 374, 326, 374, 8, 40, 124, 166, 256, 296, 92, 222, 350, 146][i]}" y="${[146, 170, 190, 116, 140, 170, 160, 186, 166, 132, 156, 186, 156, 180, 160, 120, 144, 120, 168, 190, 200, 160, 200, 210, 200, 210, 200, 210, 200, 160][i]}" width="7" height="9" rx="1" fill="${i % 3 === 0 ? '#9AB4FF' : i % 5 === 0 ? '#FF9AAB' : '#F7C76B'}" opacity=".9"/>`,
            ).join('') +
            '</g>');
      break;
    case 'food':
      s =
        sky('#FFE7CF', '#FFF5EA') +
        '<ellipse cx="200" cy="250" rx="260" ry="110" fill="#E9B98C"/>' +
        '<circle cx="130" cy="170" r="48" fill="#fff"/><circle cx="130" cy="170" r="34" fill="#F6D7A8"/><circle cx="118" cy="162" r="9" fill="#E3687B"/><circle cx="140" cy="176" r="8" fill="#4BBF8A"/><circle cx="134" cy="156" r="6" fill="#EFA43A"/>' +
        '<circle cx="270" cy="160" r="44" fill="#fff"/><circle cx="270" cy="160" r="30" fill="#E8865F"/><path d="M252 150 q18 -10 36 0 M250 164 q20 -10 40 0" stroke="#FFD9B0" stroke-width="3" fill="none"/>' +
        '<rect x="196" y="96" width="18" height="44" rx="6" fill="#fff" opacity=".85"/><rect x="198" y="112" width="14" height="26" rx="4" fill="#C94B65" opacity=".85"/>' +
        '<path d="M60 120 v40 M54 120 v14 M66 120 v14 M340 116 v46 M340 116 c10 6 10 20 0 24" stroke="#B48A63" stroke-width="3" stroke-linecap="round" fill="none"/>';
      break;
    case 'market':
      s =
        sky('#FFEBD6', '#FFF7EE') +
        '<rect y="190" width="400" height="50" fill="#E3C9A6"/>' +
        [0, 1, 2]
          .map(
            i =>
              `<g transform="translate(${20 + i * 128} 70)"><rect x="6" y="40" width="108" height="80" fill="#FFF7EB"/><path d="M0 40 h120 l-8 -30 h-104z" fill="${['#E3687B', '#497BFA', '#4BBF8A'][i]}"/><path d="M8 10 h13 l-3 30 h-13z M34 10 h13 l-1 30 h-13z M60 10 h13 v30 h-13z M86 10 h13 l3 30 h-13z" fill="#fff" opacity=".85"/><circle cx="30" cy="80" r="9" fill="#EFA43A"/><circle cx="50" cy="84" r="9" fill="#E3687B"/><circle cx="72" cy="80" r="9" fill="#4BBF8A"/><circle cx="92" cy="84" r="9" fill="#F6C343"/><rect x="18" y="92" width="86" height="6" fill="#C79B6A"/></g>`,
          )
          .join('');
      break;
    case 'football':
      s =
        `<defs>${g('#4BBF8A', '#3AA877')}</defs><rect width="400" height="240" fill="url(#${id}v)"/>` +
        Array.from(
          { length: 8 },
          (_, i) => `<rect x="${i * 50}" width="25" height="240" fill="#fff" opacity=".06"/>`,
        ).join('') +
        '<g stroke="#fff" stroke-width="3" fill="none" opacity=".85"><rect x="20" y="20" width="360" height="200"/><path d="M200 20 V220"/><circle cx="200" cy="120" r="40"/><rect x="20" y="70" width="50" height="100"/><rect x="330" y="70" width="50" height="100"/></g>' +
        '<circle cx="262" cy="150" r="18" fill="#fff"/><path d="M262 141 l7 5 -3 8 h-8 l-3 -8z" fill="#172B4D"/>';
      break;
    case 'padel':
      s =
        sky('#3B74E6', '#2D5ECC') +
        '<rect x="40" y="30" width="320" height="180" fill="#4A84F2" stroke="#fff" stroke-width="3"/>' +
        '<g stroke="#fff" stroke-width="3"><path d="M40 120 H360"/><path d="M200 60 V180"/><path d="M90 60 H310 M90 180 H310"/></g>' +
        '<rect x="40" y="114" width="320" height="12" fill="#172B4D" opacity=".35"/><rect x="20" y="20" width="360" height="200" rx="6" fill="none" stroke="#CFE0FF" stroke-width="2" opacity=".6"/>' +
        '<circle cx="138" cy="86" r="9" fill="#DDF25B"/><circle cx="270" cy="158" r="9" fill="#DDF25B"/>';
      break;
    case 'cave':
      s =
        sky('#2A2346', '#4A3C70') +
        '<ellipse cx="200" cy="170" rx="160" ry="70" fill="#F6B95C" opacity=".22"/>' +
        '<path d="M0 0 H400 V40 L380 90 L366 40 L346 110 L330 44 L300 76 L284 40 L260 120 L240 40 L220 70 L200 36 L176 104 L160 40 L140 80 L120 38 L96 116 L80 40 L58 74 L40 40 L22 96 L0 40Z" fill="#6B5A94"/>' +
        '<path d="M0 240 V200 L30 160 L52 200 L80 140 L104 200 L300 200 L320 150 L344 200 L370 166 L400 200 V240Z" fill="#594A80"/>' +
        '<rect y="206" width="400" height="34" fill="#3D6BC4" opacity=".65"/>';
      break;
    case 'park':
      s =
        sky('#D6F0E2', '#F2FBF6') +
        '<path d="M0 180 C120 160 260 190 400 170 V240 H0Z" fill="#7CCB9E"/>' +
        '<path d="M150 240 C180 210 230 200 260 180" stroke="#F4E6C6" stroke-width="16" fill="none" stroke-linecap="round"/>' +
        [
          [50, 140, 34],
          [110, 120, 42],
          [300, 128, 40],
          [360, 146, 30],
          [220, 150, 24],
        ]
          .map(
            ([x, y, r]) =>
              `<rect x="${x - 4}" y="${y + r - 6}" width="8" height="34" fill="#8A6A4E"/><circle cx="${x}" cy="${y}" r="${r}" fill="#3FA06E"/><circle cx="${x - r / 3}" cy="${y - r / 3}" r="${r / 1.6}" fill="#55B583"/>`,
          )
          .join('') +
        '<rect x="250" y="196" width="40" height="5" rx="2" fill="#8A6A4E"/><rect x="254" y="201" width="3" height="10" fill="#8A6A4E"/><rect x="283" y="201" width="3" height="10" fill="#8A6A4E"/>';
      break;
    case 'museum':
    case 'culture':
      s =
        sky('#ECE7FF', '#F8F6FF') +
        '<rect y="200" width="400" height="40" fill="#D9D1FA"/>' +
        '<path d="M90 92 L200 40 L310 92Z" fill="#8D7BE4"/><rect x="90" y="92" width="220" height="12" fill="#7A68D6"/>' +
        [0, 1, 2, 3, 4, 5]
          .map(i => `<rect x="${104 + i * 36}" y="108" width="16" height="78" rx="3" fill="#B6A9F2"/>`)
          .join('') +
        '<rect x="84" y="186" width="232" height="8" fill="#7A68D6"/><rect x="74" y="194" width="252" height="8" fill="#6A58C8"/><circle cx="200" cy="74" r="8" fill="#F1EEFD"/>';
      break;
    case 'music':
    case 'concert':
      s =
        sky('#24164A', '#4B2A7A') +
        '<path d="M80 0 L40 200 H140Z" fill="#FFD27A" opacity=".18"/><path d="M200 0 L160 200 H240Z" fill="#8D7BE4" opacity=".35"/><path d="M320 0 L260 200 H360Z" fill="#E3687B" opacity=".22"/>' +
        '<rect x="60" y="150" width="280" height="14" fill="#140C2E"/><circle cx="200" cy="120" r="12" fill="#140C2E"/><rect x="192" y="132" width="16" height="22" rx="5" fill="#140C2E"/>' +
        '<g fill="#0B0620">' +
        Array.from(
          { length: 18 },
          (_, i) =>
            `<circle cx="${10 + i * 23}" cy="${206 - (i % 2) * 6}" r="11"/><rect x="${i * 23}" y="${212 - (i % 2) * 6}" width="22" height="40" rx="9"/>`,
        ).join('') +
        '</g>' +
        '<path d="M300 70 v-30 l22 -5 v28" stroke="#FFD27A" stroke-width="3" fill="none"/><circle cx="296" cy="72" r="5" fill="#FFD27A"/><circle cx="318" cy="66" r="5" fill="#FFD27A"/>';
      break;
    case 'spa':
      s =
        sky('#CFEFF3', '#F0FBFC') +
        '<rect x="20" y="70" width="360" height="24" fill="#F2E6D3"/>' +
        [0, 1, 2, 3, 4, 5, 6]
          .map(i => `<rect x="${36 + i * 52}" y="94" width="14" height="70" fill="#F7EEDF"/>`)
          .join('') +
        '<path d="M20 70 Q200 10 380 70Z" fill="#E7D6BC"/><rect y="164" width="400" height="76" fill="#4CB7C9"/>' +
        '<path d="M30 190 q40 -10 80 0 t80 0 t80 0 t80 0" stroke="#A7E3EC" stroke-width="3" fill="none"/>' +
        '<path d="M120 150 c-10 -14 10 -20 0 -34 M200 146 c-10 -14 10 -20 0 -34 M280 150 c-10 -14 10 -20 0 -34" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>';
      break;
    case 'coffee':
      s =
        sky('#F6E8D7', '#FCF5EC') +
        '<ellipse cx="200" cy="208" rx="96" ry="16" fill="#E2C7A5"/>' +
        '<path d="M128 112 h128 v52 a40 40 0 0 1 -40 40 h-48 a40 40 0 0 1 -40 -40z" fill="#fff"/><path d="M256 126 h12 a20 20 0 0 1 0 40 h-14" stroke="#fff" stroke-width="10" fill="none"/>' +
        '<ellipse cx="192" cy="114" rx="64" ry="9" fill="#8A5A3C"/><path d="M168 96 c-8 -12 8 -18 0 -30 M196 92 c-8 -12 8 -18 0 -30 M224 96 c-8 -12 8 -18 0 -30" stroke="#C9A27E" stroke-width="4" fill="none" stroke-linecap="round"/>' +
        '<circle cx="80" cy="180" r="14" fill="#C78D5C"/><circle cx="330" cy="70" r="10" fill="#E8C49B"/>';
      break;
    case 'games':
      s =
        sky('#E3EAFF', '#F4F7FF') +
        '<rect x="70" y="80" width="90" height="90" rx="18" fill="#497BFA" transform="rotate(-12 115 125)"/>' +
        '<g fill="#fff" transform="rotate(-12 115 125)"><circle cx="95" cy="100" r="7"/><circle cx="115" cy="125" r="7"/><circle cx="135" cy="150" r="7"/></g>' +
        '<rect x="200" y="96" width="80" height="80" rx="16" fill="#E3687B" transform="rotate(10 240 136)"/><g fill="#fff" transform="rotate(10 240 136)"><circle cx="222" cy="118" r="6"/><circle cx="258" cy="118" r="6"/><circle cx="222" cy="154" r="6"/><circle cx="258" cy="154" r="6"/></g>' +
        '<rect x="300" y="60" width="54" height="76" rx="8" fill="#fff" stroke="#D6DDF2" stroke-width="2" transform="rotate(14 327 98)"/><path d="M322 92 l6 -10 l6 10 l-6 10z" fill="#E3687B" transform="rotate(14 327 98)"/>';
      break;
    case 'social':
    case 'people':
      s =
        sky('#DDF4E8', '#EEF3FF') +
        [
          [90, '#497BFA'],
          [160, '#EFA43A'],
          [230, '#E3687B'],
          [300, '#8D7BE4'],
        ]
          .map(
            ([x, c], i) =>
              `<circle cx="${x}" cy="${118 - (i % 2) * 10}" r="26" fill="#F2C9A6"/><path d="M${x - 42} 240 a42 46 0 0 1 84 0Z" fill="${c}" transform="translate(0 ${-36 - (i % 2) * 10})"/>`,
          )
          .join('') +
        '<circle cx="340" cy="54" r="14" fill="#4BBF8A" opacity=".5"/><circle cx="60" cy="60" r="10" fill="#497BFA" opacity=".35"/>';
      break;
    case 'calm':
    case 'yoga':
      s =
        sky('#E6E0FF', '#F5F2FF') +
        '<circle cx="200" cy="120" r="64" fill="#FFE7C2" opacity=".85"/>' +
        '<path d="M0 190 C100 150 200 200 300 166 C340 152 380 160 400 166 V240 H0Z" fill="#B7AAF0"/><path d="M0 214 C120 186 240 222 400 196 V240 H0Z" fill="#9A8AE6"/>' +
        '<circle cx="200" cy="148" r="11" fill="#5B4AB8"/><path d="M200 160 v18 M178 192 l22 -14 l22 14 M184 172 l16 6 l16 -6" stroke="#5B4AB8" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
      break;
    case 'gym':
    case 'sport':
      s =
        sky('#E4ECFF', '#F5F8FF') +
        '<rect x="100" y="112" width="200" height="16" rx="8" fill="#172B4D"/>' +
        '<rect x="70" y="80" width="30" height="80" rx="8" fill="#497BFA"/><rect x="300" y="80" width="30" height="80" rx="8" fill="#497BFA"/><rect x="48" y="96" width="22" height="48" rx="6" fill="#7EA2FF"/><rect x="330" y="96" width="22" height="48" rx="6" fill="#7EA2FF"/>' +
        '<rect y="200" width="400" height="40" fill="#D3DDF6"/>';
      break;
    case 'language':
      s =
        sky('#E7F0FF', '#F6FAFF') +
        '<rect x="70" y="60" width="150" height="90" rx="22" fill="#497BFA"/><path d="M110 150 l-14 28 l40 -28z" fill="#497BFA"/>' +
        '<rect x="180" y="100" width="150" height="90" rx="22" fill="#4BBF8A"/><path d="M290 190 l14 28 l-40 -28z" fill="#4BBF8A"/>' +
        '<text x="145" y="114" font-family="Inter Variable,Inter,Arial" font-weight="800" font-size="32" fill="#fff" text-anchor="middle">Hola</text><text x="255" y="154" font-family="Inter Variable,Inter,Arial" font-weight="800" font-size="30" fill="#fff" text-anchor="middle">Živjo</text>';
      break;
    case 'festive':
      s =
        sky('#1E2A5A', '#33407E') +
        '<path d="M0 60 Q100 100 200 60 T400 60" stroke="#FFE3A0" stroke-width="2" fill="none"/><path d="M0 30 Q100 70 200 30 T400 30" stroke="#FFE3A0" stroke-width="2" fill="none"/>' +
        Array.from(
          { length: 18 },
          (_, i) =>
            `<circle cx="${i * 24 + 6}" cy="${(i % 2 ? 50 : 66) - (i % 4) * 4}" r="4" fill="${['#FFD27A', '#FF9AAB', '#9AB4FF', '#7EE0B2'][i % 4]}"/>`,
        ).join('') +
        [0, 1, 2]
          .map(
            i =>
              `<g transform="translate(${40 + i * 120} 120)"><rect x="0" y="30" width="100" height="70" fill="#8A5A3C"/><path d="M-8 32 L50 0 L108 32Z" fill="#F7F3EA"/><rect x="18" y="50" width="64" height="26" fill="#FFD27A" opacity=".85"/></g>`,
          )
          .join('') +
        '<rect y="220" width="400" height="20" fill="#F7F3EA"/>';
      break;
    default:
      s = sky('#DCE6FF', '#F2F6FF');
  }
  return `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`;
}

/* Address of a photo in public/images. */
export const photoUrl = (name, small) =>
  `${import.meta.env.BASE_URL}images/${name}${small ? '-480' : ''}.webp`;

export function art(kind) {
  const name = PHOTO_ALIAS[kind] || kind;
  if (!PHOTOS.has(name)) return drawing(kind);
  return (
    drawing(kind) +
    `<img class="photo" src="${photoUrl(name)}" srcset="${photoUrl(name, true)} 480w, ${photoUrl(name)} ${name.startsWith('place-') ? 880 : 1280}w" sizes="auto, (max-width: 760px) 100vw, 640px" alt="" loading="lazy" decoding="async" onerror="this.remove()">`
  );
}

export function cover(kind, cls = '', inner = '', style = '') {
  return `<div class="cover ${cls}" style="${style}">${art(kind)}${inner}</div>`;
}
