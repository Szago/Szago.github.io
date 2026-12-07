let levels = null;

async function initLevels() {
    try {
        // Fetching from your provided URL
        const response = await fetch('../Tool1_levelcost/levels.json');
        const data = await response.json();
        levels = data.levels;
    } catch (error) {
        console.error('Error loading levels:', error);
    }
}

initLevels();

function calculateTotalCost(level) {
    if (!levels) return null;
    const endIdx = parseInt(level) - 1;
    if (endIdx >= 0 && endIdx < levels.length) {
        return levels.slice(0, endIdx + 1).reduce((total, value) => total + value, 0);
    }
    return null;
}

function abbreviateNumber(num) {
    if (num >= 1000000000) return (num / 1000000000).toFixed(2) + 'B';
    if (num >= 1000000) return (num / 1000000).toFixed(2) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toLocaleString();
}

function calculateNetWorth() {
    if (!levels) return;

    const levelInput = document.getElementById('characterLevels').value;
    const resultElement = document.getElementById('netWorthResult');
    const tableElement = document.getElementById('netWorthTable');
    const charCountElement = document.getElementById('characterCount');
    const useAbbreviatedDisplay = globalAbbreviationEnabled();

    // Parse levels: split by comma, remove whitespace, filter out non-numbers
    const rawArray = levelInput.split(',');
    levelsArray = rawArray
        .map(lvl => parseInt(lvl.trim()))
        .filter(lvl => !isNaN(lvl) && lvl > 0);

    //  check for levels with multipliers, and add copies to the main array
    const multiLevelsArray = rawArray.filter(s => s.includes('*'));
    multiLevelsArray.forEach((expr, index) => {
      pair = expr.split('*');
      lvl = parseInt(pair[0]);
      n = parseInt(pair[1]);
      if (!isNaN(n) && !isNaN(lvl) && lvl > 0 && n > 1) {
        // subtract 1 because parseInt already converted "lvl*n" -> lvl once in the first pass
        levelsArray.push(...(Array(n-1).fill(lvl)));
      }
    });

    if (levelsArray.length === 0) {
        resultElement.textContent = "0";
        charCountElement.textContent = "0 Characters Tracked";
        tableElement.innerHTML = '<div class="empty-state">Enter character levels to see the breakdown</div>';
        return;
    }

    let totalWorth = 0;
    let tableHTML = `<table><thead><tr><th>Character</th><th>Level</th><th>Investment Value</th></tr></thead><tbody>`;

    levelsArray.forEach((lvl, index) => {
        const worth = calculateTotalCost(lvl);
        if (worth !== null) {
            totalWorth += worth;
            const displayWorth = useAbbreviatedDisplay ? abbreviateNumber(worth) : worth.toLocaleString();
            tableHTML += `
                <tr>
                    <td>Character #${index + 1}</td>
                    <td>Lv. ${lvl}</td>
                    <td style="color:var(--accent); font-weight:bold;">${displayWorth}</td>
                </tr>`;
        }
    });

    tableHTML += '</tbody></table>';
    
    // Update UI
    resultElement.innerHTML = useAbbreviatedDisplay ? abbreviateNumber(totalWorth) : totalWorth.toLocaleString();
    charCountElement.textContent = `${levelsArray.length} Character${levelsArray.length > 1 ? 's' : ''} Tracked`;
    tableElement.innerHTML = tableHTML;
}

window.addEventListener('eros:abbreviation-change', calculateNetWorth);
