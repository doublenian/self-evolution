#!/usr/bin/env node

/**
 * Self-Evolving Skills - Live Demonstration
 *
 * This script demonstrates the complete evolution cycle of a skill
 * from initialization through multiple generations of improvements.
 */

const EvolutionEngine = require('./lib/evolution-engine');

// ANSI color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(color, ...args) {
  console.log(color + args.join(' ') + colors.reset);
}

function header(title) {
  console.log('\n' + colors.bright + colors.cyan + '='.repeat(60));
  console.log(`  ${title}`);
  console.log('='.repeat(60) + colors.reset + '\n');
}

async function demo() {
  header('🧬 Self-Evolving Skills Framework - Live Demo');

  const engine = new EvolutionEngine({
    minSamplesBeforeEvolution: 10,  // Lower for demo
    minImprovementThreshold: 0.05,  // 5% improvement required
    maxVariants: 3,
    autoRollback: true,
    requireApproval: false  // Auto-approve for demo
  });

  // ============================================
  // PHASE 1: Initialize the skill
  // ============================================
  header('📝 Phase 1: Skill Initialization');

  log(colors.blue, 'Creating "smart-commit" skill with evolution tracking...');

  const meta = await engine.initSkill('smart-commit');

  log(colors.green, '✓ Skill initialized!');
  log(colors.yellow, `  Version: ${meta.version}`);
  log(colors.yellow, `  Created: ${meta.created_at}`);
  log(colors.yellow, `  Initial metrics: ${JSON.stringify(meta.metrics, null, 2)}`);

  // ============================================
  // PHASE 2: Simulate usage and collect data
  // ============================================
  header('📊 Phase 2: Collecting Performance Data');

  log(colors.blue, 'Simulating skill executions with varying results...\n');

  // Simulate 15 executions with mixed results
  const scenarios = [
    { success: true, time: 1200, feedback: 'Perfect!', input: 'feat(api)' },
    { success: true, time: 1500, feedback: 'Good', input: 'fix(ui)' },
    { success: false, time: 800, feedback: 'Missing scope', input: 'feat' },
    { success: true, time: 1300, feedback: 'Great', input: 'docs(readme)' },
    { success: false, time: 900, feedback: 'Too vague', input: 'fix stuff' },
    { success: true, time: 1100, feedback: 'Good', input: 'test(auth)' },
    { success: true, time: 1400, feedback: 'Excellent', input: 'refactor(db)' },
    { success: false, time: 750, feedback: 'Wrong type', input: 'update feature' },
    { success: true, time: 1250, feedback: 'Perfect', input: 'style(css)' },
    { success: true, time: 1350, feedback: 'Good', input: 'chore(deps)' },
    { success: false, time: 850, feedback: 'Missing scope', input: 'fix bug' },
    { success: true, time: 1150, feedback: 'Great', input: 'feat(api)' },
    { success: true, time: 1450, feedback: 'Good', input: 'docs(api)' },
    { success: false, time: 800, feedback: 'Too long', input: 'feat(api): add comprehensive user authentication system with OAuth2 and JWT tokens' },
    { success: true, time: 1200, feedback: 'Perfect', input: 'test(commit)' },
  ];

  for (let i = 0; i < scenarios.length; i++) {
    const scenario = scenarios[i];
    const icon = scenario.success ? '✅' : '❌';

    await engine.recordExecution('smart-commit', {
      success: scenario.success,
      execution_time: scenario.time,
      input: { commit_type: scenario.input },
      output: { message: `Generated commit for: ${scenario.input}` },
      feedback: scenario.feedback
    });

    log(
      scenario.success ? colors.green : colors.red,
      `  Execution ${i + 1}: ${icon} ${scenario.feedback} (${scenario.time}ms)`
    );
  }

  const updatedMeta = await engine.getSkillMeta('smart-commit');

  log(colors.cyan, '\n📈 Current Performance:');
  log(colors.yellow, `  Total Executions: ${updatedMeta.metrics.total_executions}`);
  log(colors.yellow, `  Success Rate: ${(updatedMeta.metrics.success_rate * 100).toFixed(1)}%`);
  log(colors.yellow, `  Accepted: ${updatedMeta.metrics.acceptance_count}`);
  log(colors.yellow, `  Rejected: ${updatedMeta.metrics.rejection_count}`);
  log(colors.yellow, `  Avg Time: ${updatedMeta.metrics.avg_execution_time.toFixed(0)}ms`);

  // ============================================
  // PHASE 3: Analyze performance and patterns
  // ============================================
  header('🔍 Phase 3: Performance Analysis');

  log(colors.blue, 'Analyzing execution patterns...\n');

  const analysis = await engine.analyze('smart-commit');

  log(colors.cyan, 'Analysis Results:');
  log(colors.yellow, `  Ready to Evolve: ${analysis.ready_to_evolve ? '✅ Yes' : '❌ No'}`);
  log(colors.yellow, `  Current Success Rate: ${(analysis.current_performance.success_rate * 100).toFixed(1)}%`);

  if (analysis.patterns.failure_patterns?.length > 0) {
    log(colors.red, '\n  ⚠️  Common Failure Patterns:');
    analysis.patterns.failure_patterns.forEach(p => {
      log(colors.yellow, `    - ${p}`);
    });
  }

  if (analysis.improvement_opportunities.length > 0) {
    log(colors.cyan, '\n  💡 Improvement Opportunities:');
    analysis.improvement_opportunities.forEach(opp => {
      log(colors.yellow, `    [${opp.priority}] ${opp.description}`);
    });
  }

  // ============================================
  // PHASE 4: Generate evolved variants
  // ============================================
  header('🧬 Phase 4: Generating Evolved Variants');

  log(colors.blue, 'Generating improved variants based on analysis...\n');

  const variants = await engine.generateVariants('smart-commit');

  log(colors.green, `✓ Generated ${variants.length} variant(s)\n`);

  variants.forEach((variant, index) => {
    log(colors.cyan, `Variant ${index + 1}: ${variant.version}`);
    log(colors.yellow, `  Type: ${variant.type}`);
    log(colors.yellow, `  Changes: ${variant.changes}`);
    console.log('');
  });

  // ============================================
  // PHASE 5: Deploy best variant
  // ============================================
  header('🚀 Phase 5: Deploying Improvement');

  log(colors.blue, 'Testing variants and deploying best performer...\n');

  // Simulate test results showing improvement
  const testResults = {
    improvement: 0.18,  // 18% improvement
    metrics: {
      success_rate: 0.85,
      avg_execution_time: 1100,
      user_feedback: 4.5
    }
  };

  log(colors.cyan, 'Test Results:');
  log(colors.yellow, `  Expected Improvement: +${(testResults.improvement * 100).toFixed(1)}%`);
  log(colors.yellow, `  Projected Success Rate: ${(testResults.metrics.success_rate * 100).toFixed(1)}%`);

  const deployed = await engine.deploy('smart-commit', variants[0], testResults);

  if (deployed) {
    log(colors.green, '\n✅ Successfully deployed new version!');

    const finalMeta = await engine.getSkillMeta('smart-commit');

    log(colors.cyan, '\n📊 Final State:');
    log(colors.yellow, `  New Version: ${finalMeta.version}`);
    log(colors.yellow, `  Evolution History: ${finalMeta.evolution_history.length} change(s)`);

    if (finalMeta.evolution_history.length > 0) {
      const lastEvolution = finalMeta.evolution_history[finalMeta.evolution_history.length - 1];
      log(colors.cyan, '\n🧬 Latest Evolution:');
      log(colors.yellow, `  From: ${lastEvolution.from_version} → To: ${lastEvolution.version}`);
      log(colors.yellow, `  Type: ${lastEvolution.change_type}`);
      log(colors.yellow, `  Changes: ${lastEvolution.changes}`);
      log(colors.yellow, `  Improvement: +${(lastEvolution.improvement * 100).toFixed(1)}%`);
      log(colors.yellow, `  Time: ${lastEvolution.timestamp}`);
    }
  }

  // ============================================
  // PHASE 6: Demonstrate rollback
  // ============================================
  header('🔄 Phase 6: Rollback Demonstration');

  log(colors.blue, 'Simulating performance degradation and rolling back...\n');

  log(colors.red, '⚠️  Performance dropped! Rolling back to v1.0.0...\n');

  const rolledBack = await engine.rollback('smart-commit', '1.0.0');

  if (rolledBack) {
    const rollbackMeta = await engine.getSkillMeta('smart-commit');
    log(colors.green, '✅ Rollback successful!');
    log(colors.yellow, `  Current Version: ${rollbackMeta.version}`);
    log(colors.yellow, `  Total Evolutions: ${rollbackMeta.evolution_history.length}`);

    const lastEvent = rollbackMeta.evolution_history[rollbackMeta.evolution_history.length - 1];
    log(colors.yellow, `  Last Event: ${lastEvent.change_type} (${lastEvent.reason})`);
  }

  // ============================================
  // Summary
  // ============================================
  header('📋 Summary');

  const summaryMeta = await engine.getSkillMeta('smart-commit');

  log(colors.cyan, 'Skill Evolution Journey:');
  log(colors.yellow, `  Version History: v1.0.0 → v1.0.1 (rollback) → v1.0.0`);
  log(colors.yellow, `  Total Executions: ${summaryMeta.metrics.total_executions}`);
  log(colors.yellow, `  Success Rate: ${(summaryMeta.metrics.success_rate * 100).toFixed(1)}%`);
  log(colors.yellow, `  Evolution Events: ${summaryMeta.evolution_history.length}`);

  console.log('');
  log(colors.green, colors.bright, '✨ Demonstration Complete!');
  console.log('');
  log(colors.cyan, 'Key Features Demonstrated:');
  log(colors.yellow, '  ✓ Skill initialization with metadata tracking');
  log(colors.yellow, '  ✓ Performance metrics collection');
  log(colors.yellow, '  ✓ Pattern analysis and opportunity detection');
  log(colors.yellow, '  ✓ Variant generation with multiple strategies');
  log(colors.yellow, '  ✓ Safe deployment with improvement validation');
  log(colors.yellow, '  ✓ Automatic rollback capability');
  console.log('');

  log(colors.cyan, 'The skill has evolved through data-driven optimization! 🧬');
  console.log('');
}

// Run the demo
demo().catch(console.error);
