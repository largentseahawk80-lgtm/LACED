// ============================================================
// Local Storage Manager — templates, designs, projects
// ============================================================

const STORAGE_KEYS = {
  TEMPLATES: 'ss_templates',
  DESIGNS: 'ss_designs',
  PROJECTS: 'ss_projects',
  SETTINGS: 'ss_settings',
};

/**
 * Save a template (blanked shoe image) for reuse
 */
export function saveTemplate(name, dataUrl, metadata = {}) {
  const templates = getTemplates();
  const template = {
    id: Date.now().toString(36),
    name,
    dataUrl,
    createdAt: new Date().toISOString(),
    ...metadata,
  };
  templates.push(template);
  try {
    localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(templates));
  } catch (e) {
    console.warn('Storage full, removing oldest template');
    templates.shift();
    localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(templates));
  }
  return template;
}

/**
 * Get all saved templates
 */
export function getTemplates() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATES) || '[]');
  } catch {
    return [];
  }
}

/**
 * Delete a template by id
 */
export function deleteTemplate(id) {
  const templates = getTemplates().filter(t => t.id !== id);
  localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(templates));
}

/**
 * Save a finished design
 */
export function saveDesign(name, dataUrl, project = 'Default', customer = '') {
  const designs = getDesigns();
  const design = {
    id: Date.now().toString(36),
    name,
    dataUrl,
    project,
    customer,
    createdAt: new Date().toISOString(),
  };
  designs.push(design);
  try {
    localStorage.setItem(STORAGE_KEYS.DESIGNS, JSON.stringify(designs));
  } catch (e) {
    console.warn('Storage full, removing oldest design');
    designs.shift();
    localStorage.setItem(STORAGE_KEYS.DESIGNS, JSON.stringify(designs));
  }
  return design;
}

/**
 * Get all saved designs
 */
export function getDesigns() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.DESIGNS) || '[]');
  } catch {
    return [];
  }
}

/**
 * Delete a design by id
 */
export function deleteDesign(id) {
  const designs = getDesigns().filter(d => d.id !== id);
  localStorage.setItem(STORAGE_KEYS.DESIGNS, JSON.stringify(designs));
}

/**
 * Get unique project names
 */
export function getProjects() {
  const designs = getDesigns();
  return [...new Set(designs.map(d => d.project).filter(Boolean))];
}
