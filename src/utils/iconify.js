import { addCollection } from '@iconify/vue/dist/offline';

// 导入需要的图标集
import materialSymbols from '@iconify/json/json/material-symbols.json';
import fluent from '@iconify/json/json/fluent.json';
import iconParkSolid from '@iconify/json/json/icon-park-solid.json';

// 注册图标集
addCollection(materialSymbols);
addCollection(fluent);
addCollection(iconParkSolid);