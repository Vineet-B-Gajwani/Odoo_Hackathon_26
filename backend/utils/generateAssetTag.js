const prisma = require('../config/db');

/**
 * Generates a sequential asset tag in the format AST-XXX.
 * Queries the database for the highest existing tag number and increments.
 *
 * @returns {Promise<string>} The next available asset tag (e.g., "AST-016")
 */
async function generateAssetTag() {
  const lastAsset = await prisma.asset.findFirst({
    orderBy: { assetTag: 'desc' },
    select: { assetTag: true },
  });

  let nextNumber = 1;

  if (lastAsset && lastAsset.assetTag) {
    const match = lastAsset.assetTag.match(/AST-(\d+)/);
    if (match) {
      nextNumber = parseInt(match[1], 10) + 1;
    }
  }

  return `AST-${String(nextNumber).padStart(3, '0')}`;
}

module.exports = generateAssetTag;
