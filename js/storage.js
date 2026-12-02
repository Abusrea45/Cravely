var STORAGE_PREFIX = 'cravely_v2_';

function tableKey(table) {
  return STORAGE_PREFIX + table;
}

function counterKey(table) {
  return STORAGE_PREFIX + table + '_nextId';
}

function getAll(table) {
  try {
    var raw = localStorage.getItem(tableKey(table));
    if (!raw) return [];
    var data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(function (r) {
      return r !== null && typeof r === 'object';
    });
  } catch (e) {
    return [];
  }
}

function hasTable(table) {
  try {
    return localStorage.getItem(tableKey(table)) !== null;
  } catch (e) {
    return false;
  }
}

function saveAll(table, records) {
  try {
    localStorage.setItem(tableKey(table), JSON.stringify(records));
    return true;
  } catch (e) {
    return false;
  }
}

function replaceAll(table, records) {
  return saveAll(table, records);
}

function nextId(table) {
  try {
    var counter = parseInt(localStorage.getItem(counterKey(table)), 10);
    var maxId = getAll(table).reduce(function (max, r) {
      return Math.max(max, Number(r.id) || 0);
    }, 0);
    var id = Math.max(isNaN(counter) ? 1 : counter, maxId + 1);
    localStorage.setItem(counterKey(table), String(id + 1));
    return id;
  } catch (e) {
    return null;
  }
}

function getById(table, id) {
  var wanted = Number(id);
  var all = getAll(table);
  for (var i = 0; i < all.length; i++) {
    if (Number(all[i].id) === wanted) return all[i];
  }
  return null;
}

function insert(table, record) {
  var all = getAll(table);
  var id = nextId(table);
  if (id === null) return null;
  var newRecord = Object.assign({}, record, { id: id });
  all.push(newRecord);
  return saveAll(table, all) ? newRecord : null;
}

function update(table, id, changes) {
  var wanted = Number(id);
  var all = getAll(table);
  for (var i = 0; i < all.length; i++) {
    if (Number(all[i].id) === wanted) {
      var original = all[i];
      all[i] = Object.assign({}, original, changes, { id: original.id });
      if (table === 'recipes') {
        all[i].createdBy = original.createdBy;
      }
      return saveAll(table, all) ? all[i] : null;
    }
  }
  return null;
}

function remove(table, id) {
  var wanted = Number(id);
  var all = getAll(table);
  var kept = all.filter(function (r) {
    return Number(r.id) !== wanted;
  });
  if (kept.length === all.length) return false;
  return saveAll(table, kept);
}

function find(table, predicate) {
  return getAll(table).filter(predicate);
}
