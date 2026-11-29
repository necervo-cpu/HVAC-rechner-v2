import { lazy, type ComponentType } from 'react';
const VoltageDropCalculator = lazy(() =>
  import('./VoltageDropCalculator').then((m) => ({ default: m.VoltageDropCalculator }))
);
const SensorCalculator = lazy(() =>
  import('./SensorCalculator').then((m) => ({ default: m.SensorCalculator }))
);
const ThermalPowerCalculator = lazy(() =>
  import('./ThermalPowerCalculator').then((m) => ({ default: m.ThermalPowerCalculator }))
);
const MagCalculator = lazy(() =>
  import('./MagCalculator').then((m) => ({ default: m.MagCalculator }))
);
const VentilationCalculator = lazy(() =>
  import('./VentilationCalculator').then((m) => ({ default: m.VentilationCalculator }))
);
const FGasCalculator = lazy(() =>
  import('./FGasCalculator').then((m) => ({ default: m.FGasCalculator }))
);
const PowerCurrentCalculator = lazy(() =>
  import('./PowerCurrentCalculator').then((m) => ({ default: m.PowerCurrentCalculator }))
);
const AnalogSignalCalculator = lazy(() =>
  import('./AnalogSignalCalculator').then((m) => ({ default: m.AnalogSignalCalculator }))
);
const SuperheatCalculator = lazy(() =>
  import('./SuperheatCalculator').then((m) => ({ default: m.SuperheatCalculator }))
);
const PipeSizingCalculator = lazy(() =>
  import('./PipeSizingCalculator').then((m) => ({ default: m.PipeSizingCalculator }))
);
const AirChangeCalculator = lazy(() =>
  import('./AirChangeCalculator').then((m) => ({ default: m.AirChangeCalculator }))
);
const OhmsLawCalculator = lazy(() =>
  import('./OhmsLawCalculator').then((m) => ({ default: m.OhmsLawCalculator }))
);
const EnergyCostCalculator = lazy(() =>
  import('./EnergyCostCalculator').then((m) => ({ default: m.EnergyCostCalculator }))
);
const HeatingCurveCalculator = lazy(() =>
  import('./HeatingCurveCalculator').then((m) => ({ default: m.HeatingCurveCalculator }))
);
const DewPointCalculator = lazy(() =>
  import('./DewPointCalculator').then((m) => ({ default: m.DewPointCalculator }))
);
const KvValueCalculator = lazy(() =>
  import('./KvValueCalculator').then((m) => ({ default: m.KvValueCalculator }))
);
const MixingTempCalculator = lazy(() =>
  import('./MixingTempCalculator').then((m) => ({ default: m.MixingTempCalculator }))
);
const CoolingLoadCalculator = lazy(() =>
  import('./CoolingLoadCalculator').then((m) => ({ default: m.CoolingLoadCalculator }))
);
const RefrigerantChargeCalculator = lazy(() =>
  import('./RefrigerantChargeCalculator').then((m) => ({ default: m.RefrigerantChargeCalculator }))
);
const HeatRecoveryCalculator = lazy(() =>
  import('./HeatRecoveryCalculator').then((m) => ({ default: m.HeatRecoveryCalculator }))
);
const HvacUnitsCalculator = lazy(() =>
  import('./HvacUnitsCalculator').then((m) => ({ default: m.HvacUnitsCalculator }))
);
const BatteryChargeCalculator = lazy(() =>
  import('./BatteryChargeCalculator').then((m) => ({ default: m.BatteryChargeCalculator }))
);
const Enwg14aCalculator = lazy(() =>
  import('./Enwg14aCalculator').then((m) => ({ default: m.Enwg14aCalculator }))
);
const ShortCircuitCalculator = lazy(() =>
  import('./ShortCircuitCalculator').then((m) => ({ default: m.ShortCircuitCalculator }))
);
const ReactivePowerCalculator = lazy(() =>
  import('./ReactivePowerCalculator').then((m) => ({ default: m.ReactivePowerCalculator }))
);
const ModbusConverterCalculator = lazy(() =>
  import('./ModbusConverterCalculator').then((m) => ({ default: m.ModbusConverterCalculator }))
);
const PidStepCalculator = lazy(() =>
  import('./PidStepCalculator').then((m) => ({ default: m.PidStepCalculator }))
);
const ResistorNetworkCalculator = lazy(() =>
  import('./ResistorNetworkCalculator').then((m) => ({ default: m.ResistorNetworkCalculator }))
);
const SensorCableErrorCalculator = lazy(() =>
  import('./SensorCableErrorCalculator').then((m) => ({ default: m.SensorCableErrorCalculator }))
);
const BufferTankCalculator = lazy(() =>
  import('./BufferTankCalculator').then((m) => ({ default: m.BufferTankCalculator }))
);
const HeatingLoadCalculator = lazy(() =>
  import('./HeatingLoadCalculator').then((m) => ({ default: m.HeatingLoadCalculator }))
);
const HydraulicBalanceCalculator = lazy(() =>
  import('./HydraulicBalanceCalculator').then((m) => ({ default: m.HydraulicBalanceCalculator }))
);
const GlycolMixCalculator = lazy(() =>
  import('./GlycolMixCalculator').then((m) => ({ default: m.GlycolMixCalculator }))
);
const PtChartCalculator = lazy(() =>
  import('./PtChartCalculator').then((m) => ({ default: m.PtChartCalculator }))
);
const CopEerCalculator = lazy(() =>
  import('./CopEerCalculator').then((m) => ({ default: m.CopEerCalculator }))
);
const CondensateCalcCalculator = lazy(() =>
  import('./CondensateCalcCalculator').then((m) => ({ default: m.CondensateCalcCalculator }))
);
const RefrigerantFlowCalculator = lazy(() =>
  import('./RefrigerantFlowCalculator').then((m) => ({ default: m.RefrigerantFlowCalculator }))
);
const KwlBalanceCalculator = lazy(() =>
  import('./KwlBalanceCalculator').then((m) => ({ default: m.KwlBalanceCalculator }))
);
const AirCoilPowerCalculator = lazy(() =>
  import('./AirCoilPowerCalculator').then((m) => ({ default: m.AirCoilPowerCalculator }))
);
const DuctPressureDropCalculator = lazy(() =>
  import('./DuctPressureDropCalculator').then((m) => ({ default: m.DuctPressureDropCalculator }))
);
const SoundLevelCalculator = lazy(() =>
  import('./SoundLevelCalculator').then((m) => ({ default: m.SoundLevelCalculator }))
);
const PvStringCalculator = lazy(() =>
  import('./PvStringCalculator').then((m) => ({ default: m.PvStringCalculator }))
);
const ConduitFillCalculator = lazy(() =>
  import('./ConduitFillCalculator').then((m) => ({ default: m.ConduitFillCalculator }))
);
const CabinetCoolingCalculator = lazy(() =>
  import('./CabinetCoolingCalculator').then((m) => ({ default: m.CabinetCoolingCalculator }))
);
const MotorProtectionCalculator = lazy(() =>
  import('./MotorProtectionCalculator').then((m) => ({ default: m.MotorProtectionCalculator }))
);
const VoltageDividerCalculator = lazy(() =>
  import('./VoltageDividerCalculator').then((m) => ({ default: m.VoltageDividerCalculator }))
);
const S0PulseCalculator = lazy(() =>
  import('./S0PulseCalculator').then((m) => ({ default: m.S0PulseCalculator }))
);
const Rs485BusCalculator = lazy(() =>
  import('./Rs485BusCalculator').then((m) => ({ default: m.Rs485BusCalculator }))
);
const HysteresisCheckCalculator = lazy(() =>
  import('./HysteresisCheckCalculator').then((m) => ({ default: m.HysteresisCheckCalculator }))
);
const PipeVolumeCalculator = lazy(() =>
  import('./PipeVolumeCalculator').then((m) => ({ default: m.PipeVolumeCalculator }))
);
const RadiatorPowerCalculator = lazy(() =>
  import('./RadiatorPowerCalculator').then((m) => ({ default: m.RadiatorPowerCalculator }))
);
const PumpPowerCalculator = lazy(() =>
  import('./PumpPowerCalculator').then((m) => ({ default: m.PumpPowerCalculator }))
);
const DhwCalcCalculator = lazy(() =>
  import('./DhwCalcCalculator').then((m) => ({ default: m.DhwCalcCalculator }))
);
const RefrigerantPipeVolumeCalculator = lazy(() =>
  import('./RefrigerantPipeVolumeCalculator').then((m) => ({
    default: m.RefrigerantPipeVolumeCalculator,
  }))
);
const BivalencePointCalculator = lazy(() =>
  import('./BivalencePointCalculator').then((m) => ({ default: m.BivalencePointCalculator }))
);
const GwpCompareCalculator = lazy(() =>
  import('./GwpCompareCalculator').then((m) => ({ default: m.GwpCompareCalculator }))
);
const DefrostCheckCalculator = lazy(() =>
  import('./DefrostCheckCalculator').then((m) => ({ default: m.DefrostCheckCalculator }))
);
const FanAffinityCalculator = lazy(() =>
  import('./FanAffinityCalculator').then((m) => ({ default: m.FanAffinityCalculator }))
);
const DuctSurfaceCalculator = lazy(() =>
  import('./DuctSurfaceCalculator').then((m) => ({ default: m.DuctSurfaceCalculator }))
);
const AirMixingCalculator = lazy(() =>
  import('./AirMixingCalculator').then((m) => ({ default: m.AirMixingCalculator }))
);
const SfpValueCalculator = lazy(() =>
  import('./SfpValueCalculator').then((m) => ({ default: m.SfpValueCalculator }))
);
const UpsRuntimeCalculator = lazy(() =>
  import('./UpsRuntimeCalculator').then((m) => ({ default: m.UpsRuntimeCalculator }))
);
const EvChargingCalculator = lazy(() =>
  import('./EvChargingCalculator').then((m) => ({ default: m.EvChargingCalculator }))
);
const CableWeightCalculator = lazy(() =>
  import('./CableWeightCalculator').then((m) => ({ default: m.CableWeightCalculator }))
);
const PowerSupply24vCalculator = lazy(() =>
  import('./PowerSupply24vCalculator').then((m) => ({ default: m.PowerSupply24vCalculator }))
);
const LightingCalcCalculator = lazy(() =>
  import('./LightingCalcCalculator').then((m) => ({ default: m.LightingCalcCalculator }))
);
const PvAutarkyCalculator = lazy(() =>
  import('./PvAutarkyCalculator').then((m) => ({ default: m.PvAutarkyCalculator }))
);
const ActuatorPositionCalculator = lazy(() =>
  import('./ActuatorPositionCalculator').then((m) => ({ default: m.ActuatorPositionCalculator }))
);
const PwmCalcCalculator = lazy(() =>
  import('./PwmCalcCalculator').then((m) => ({ default: m.PwmCalcCalculator }))
);
const BitmaskDecoderCalculator = lazy(() =>
  import('./BitmaskDecoderCalculator').then((m) => ({ default: m.BitmaskDecoderCalculator }))
);
const HeatMeterCheckCalculator = lazy(() =>
  import('./HeatMeterCheckCalculator').then((m) => ({ default: m.HeatMeterCheckCalculator }))
);
const SensorToleranceCalculator = lazy(() =>
  import('./SensorToleranceCalculator').then((m) => ({ default: m.SensorToleranceCalculator }))
);
const BarometricAltitudeCalculator = lazy(() =>
  import('./BarometricAltitudeCalculator').then((m) => ({
    default: m.BarometricAltitudeCalculator,
  }))
);
const UfhPipeLengthCalculator = lazy(() =>
  import('./UfhPipeLengthCalculator').then((m) => ({ default: m.UfhPipeLengthCalculator }))
);
const ThermalExpansionCalculator = lazy(() =>
  import('./ThermalExpansionCalculator').then((m) => ({ default: m.ThermalExpansionCalculator }))
);
const PipeHeatLossCalculator = lazy(() =>
  import('./PipeHeatLossCalculator').then((m) => ({ default: m.PipeHeatLossCalculator }))
);
const CirculationLossCalculator = lazy(() =>
  import('./CirculationLossCalculator').then((m) => ({ default: m.CirculationLossCalculator }))
);
const WpBufferSizingCalculator = lazy(() =>
  import('./WpBufferSizingCalculator').then((m) => ({ default: m.WpBufferSizingCalculator }))
);
const PressureTestCalculator = lazy(() =>
  import('./PressureTestCalculator').then((m) => ({ default: m.PressureTestCalculator }))
);
const VacuumUnitsCalculator = lazy(() =>
  import('./VacuumUnitsCalculator').then((m) => ({ default: m.VacuumUnitsCalculator }))
);
const N2PressureTempCalculator = lazy(() =>
  import('./N2PressureTempCalculator').then((m) => ({ default: m.N2PressureTempCalculator }))
);
const JazCalcCalculator = lazy(() =>
  import('./JazCalcCalculator').then((m) => ({ default: m.JazCalcCalculator }))
);
const CompressionRatioCalculator = lazy(() =>
  import('./CompressionRatioCalculator').then((m) => ({ default: m.CompressionRatioCalculator }))
);
const AcNoiseNeighborCalculator = lazy(() =>
  import('./AcNoiseNeighborCalculator').then((m) => ({ default: m.AcNoiseNeighborCalculator }))
);
const ColdRoomLoadCalculator = lazy(() =>
  import('./ColdRoomLoadCalculator').then((m) => ({ default: m.ColdRoomLoadCalculator }))
);
const Co2VentilationCalculator = lazy(() =>
  import('./Co2VentilationCalculator').then((m) => ({ default: m.Co2VentilationCalculator }))
);
const FilterEnergyCostCalculator = lazy(() =>
  import('./FilterEnergyCostCalculator').then((m) => ({ default: m.FilterEnergyCostCalculator }))
);
const AirDensityCalculator = lazy(() =>
  import('./AirDensityCalculator').then((m) => ({ default: m.AirDensityCalculator }))
);
const AirDiffuserCalculator = lazy(() =>
  import('./AirDiffuserCalculator').then((m) => ({ default: m.AirDiffuserCalculator }))
);
const HumidificationCalcCalculator = lazy(() =>
  import('./HumidificationCalcCalculator').then((m) => ({
    default: m.HumidificationCalcCalculator,
  }))
);
const Din1946FlowCalculator = lazy(() =>
  import('./Din1946FlowCalculator').then((m) => ({ default: m.Din1946FlowCalculator }))
);

const CirculatorSizingCalculator = lazy(() =>
  import('./CirculatorSizingCalculator').then((m) => ({ default: m.CirculatorSizingCalculator }))
);
const NpshCheckCalculator = lazy(() =>
  import('./NpshCheckCalculator').then((m) => ({ default: m.NpshCheckCalculator }))
);
const PumpReplacementCalculator = lazy(() =>
  import('./PumpReplacementCalculator').then((m) => ({ default: m.PumpReplacementCalculator }))
);
const PumpAffinityCalculator = lazy(() =>
  import('./PumpAffinityCalculator').then((m) => ({ default: m.PumpAffinityCalculator }))
);
const BoosterPumpCalculator = lazy(() =>
  import('./BoosterPumpCalculator').then((m) => ({ default: m.BoosterPumpCalculator }))
);
const PumpGlycolCorrectionCalculator = lazy(() =>
  import('./PumpGlycolCorrectionCalculator').then((m) => ({
    default: m.PumpGlycolCorrectionCalculator,
  }))
);
const DualPumpCalculator = lazy(() =>
  import('./DualPumpCalculator').then((m) => ({ default: m.DualPumpCalculator }))
);
const PumpTypeDecoderCalculator = lazy(() =>
  import('./PumpTypeDecoderCalculator').then((m) => ({ default: m.PumpTypeDecoderCalculator }))
);
const LambdaSchemesCalculator = lazy(() =>
  import('./LambdaSchemesCalculator').then((m) => ({ default: m.LambdaSchemesCalculator }))
);
const FuehlerSearchCalculator = lazy(() =>
  import('./FuehlerSearchCalculator').then((m) => ({ default: m.FuehlerSearchCalculator }))
);
const FuehlerFroelingCalculator = lazy(() =>
  import('./FuehlerSearchCalculator').then((m) => ({ default: m.FuehlerFroelingCalculator }))
);
const FuehlerBroetjeCalculator = lazy(() =>
  import('./FuehlerSearchCalculator').then((m) => ({ default: m.FuehlerBroetjeCalculator }))
);
const FuehlerLambdaCalculator = lazy(() =>
  import('./FuehlerSearchCalculator').then((m) => ({ default: m.FuehlerLambdaCalculator }))
);
const FuehlerBoschCalculator = lazy(() =>
  import('./FuehlerSearchCalculator').then((m) => ({ default: m.FuehlerBoschCalculator }))
);
const FehlercodeSearchCalculator = lazy(() =>
  import('./FehlercodeSearchCalculator').then((m) => ({ default: m.FehlercodeSearchCalculator }))
);
const FehlercodeFroelingCalculator = lazy(() =>
  import('./FehlercodeSearchCalculator').then((m) => ({ default: m.FehlercodeFroelingCalculator }))
);
const FehlercodeBroetjeCalculator = lazy(() =>
  import('./FehlercodeSearchCalculator').then((m) => ({ default: m.FehlercodeBroetjeCalculator }))
);
const FehlercodeLambdaCalculator = lazy(() =>
  import('./FehlercodeSearchCalculator').then((m) => ({ default: m.FehlercodeLambdaCalculator }))
);
const FehlercodeBoschCalculator = lazy(() =>
  import('./FehlercodeSearchCalculator').then((m) => ({ default: m.FehlercodeBoschCalculator }))
);
const FehlercodeBuderusCalculator = lazy(() =>
  import('./FehlercodeSearchCalculator').then((m) => ({ default: m.FehlercodeBuderusCalculator }))
);
const FehlercodeViessmannCalculator = lazy(() =>
  import('./FehlercodeSearchCalculator').then((m) => ({
    default: m.FehlercodeViessmannCalculator,
  }))
);
const FehlercodeVaillantCalculator = lazy(() =>
  import('./FehlercodeSearchCalculator').then((m) => ({ default: m.FehlercodeVaillantCalculator }))
);
const FehlercodeDaikinCalculator = lazy(() =>
  import('./FehlercodeSearchCalculator').then((m) => ({ default: m.FehlercodeDaikinCalculator }))
);
const FehlercodeMitsubishiCalculator = lazy(() =>
  import('./FehlercodeSearchCalculator').then((m) => ({
    default: m.FehlercodeMitsubishiCalculator,
  }))
);

export type CategoryId =
  | 'elektro'
  | 'msr'
  | 'hydraulik'
  | 'pumpen'
  | 'klima'
  | 'lueftung'
  | 'schemen'
  | 'fuehler'
  | 'fehlercode';

export interface CategoryColor {
  dark: string;
  light: string;
  softDark: string;
  softLight: string;
  varName: string;
  softVarName: string;
}

export interface CategoryDefinition {
  id: CategoryId;
  label: string;
  icon: string;
  color: CategoryColor;
  badge?: string;
  /** Keine Anzahl „x Rechner“ auf der Startseite (Nachschlage-Kategorien). */
  hideCount?: boolean;
  /** Unfertig: Kategorie samt Rechnern ist unsichtbar, bis die BETA-PIN eingegeben wurde. */
  beta?: boolean;
}

/** Reihenfolge = Reihenfolge der Filter-Chips auf der Startseite. */
export const CATEGORIES: readonly CategoryDefinition[] = [
  {
    id: 'elektro',
    label: 'Elektro',
    icon: 'bolt',
    color: {
      dark: '#F59E0B',
      light: '#B45309',
      softDark: 'rgba(245, 158, 11, 0.16)',
      softLight: 'rgba(180, 83, 9, 0.14)',
      varName: 'var(--cat-elektro)',
      softVarName: 'var(--cat-elektro-soft)',
    },
  },
  {
    id: 'msr',
    label: 'MSR',
    icon: 'thermostat',
    color: {
      dark: '#8B5CF6',
      light: '#7C3AED',
      softDark: 'rgba(139, 92, 246, 0.16)',
      softLight: 'rgba(124, 58, 237, 0.14)',
      varName: 'var(--cat-msr)',
      softVarName: 'var(--cat-msr-soft)',
    },
  },
  {
    id: 'hydraulik',
    label: 'Hydraulik',
    icon: 'water_drop',
    color: {
      dark: '#F97316',
      light: '#EA580C',
      softDark: 'rgba(249, 115, 22, 0.16)',
      softLight: 'rgba(234, 88, 12, 0.14)',
      varName: 'var(--cat-hydraulik)',
      softVarName: 'var(--cat-hydraulik-soft)',
    },
  },
  {
    id: 'pumpen',
    label: 'Pumpentechnik',
    icon: 'water_pump',
    color: {
      dark: '#3B82F6',
      light: '#2563EB',
      softDark: 'rgba(59, 130, 246, 0.16)',
      softLight: 'rgba(37, 99, 235, 0.14)',
      varName: 'var(--cat-pumpen)',
      softVarName: 'var(--cat-pumpen-soft)',
    },
  },
  {
    id: 'klima',
    label: 'Klima',
    icon: 'ac_unit',
    color: {
      dark: '#06B6D4',
      light: '#0891B2',
      softDark: 'rgba(6, 182, 212, 0.16)',
      softLight: 'rgba(8, 145, 178, 0.14)',
      varName: 'var(--cat-klima)',
      softVarName: 'var(--cat-klima-soft)',
    },
  },
  {
    id: 'lueftung',
    label: 'Lüftung',
    icon: 'air',
    color: {
      dark: '#10B981',
      light: '#059669',
      softDark: 'rgba(16, 185, 129, 0.16)',
      softLight: 'rgba(5, 150, 105, 0.14)',
      varName: 'var(--cat-lueftung)',
      softVarName: 'var(--cat-lueftung-soft)',
    },
  },
  {
    id: 'schemen',
    label: 'Schemen',
    icon: 'schema',
    color: {
      dark: '#818CF8',
      light: '#4F46E5',
      softDark: 'rgba(129, 140, 248, 0.16)',
      softLight: 'rgba(79, 70, 229, 0.14)',
      varName: 'var(--cat-schemen)',
      softVarName: 'var(--cat-schemen-soft)',
    },
  },
  {
    id: 'fuehler',
    hideCount: true,
    beta: true,
    label: 'Temperaturfühler',
    icon: 'sensors',
    badge: 'BETA',
    color: {
      dark: '#F43F5E',
      light: '#E11D48',
      softDark: 'rgba(244, 63, 94, 0.16)',
      softLight: 'rgba(225, 29, 72, 0.14)',
      varName: 'var(--cat-fuehler)',
      softVarName: 'var(--cat-fuehler-soft)',
    },
  },
  {
    id: 'fehlercode',
    hideCount: true,
    beta: true,
    badge: 'BETA',
    label: 'Fehlercodes',
    icon: 'error',
    color: {
      dark: '#D946EF',
      light: '#A21CAF',
      softDark: 'rgba(217, 70, 239, 0.16)',
      softLight: 'rgba(162, 28, 175, 0.14)',
      varName: 'var(--cat-fehlercode)',
      softVarName: 'var(--cat-fehlercode-soft)',
    },
  },
];

export type ModuleId =
  | 'cable'
  | 'sensor'
  | 'thermal'
  | 'mag'
  | 'ventilation'
  | 'fgas'
  | 'powerCurrent'
  | 'analogSignal'
  | 'superheat'
  | 'pipeSizing'
  | 'airChange'
  | 'ohmsLaw'
  | 'energyCost'
  | 'heatingCurve'
  | 'dewPoint'
  | 'kvValue'
  | 'mixingTemp'
  | 'coolingLoad'
  | 'refrigerantCharge'
  | 'heatRecovery'
  | 'hvacUnits'
  | 'batteryCharge'
  | 'enwg14a'
  | 'shortCircuit'
  | 'reactivePower'
  | 'modbusConverter'
  | 'pidStep'
  | 'resistorNetwork'
  | 'sensorCableError'
  | 'bufferTank'
  | 'heatingLoad'
  | 'hydraulicBalance'
  | 'glycolMix'
  | 'ptChart'
  | 'copEer'
  | 'condensateCalc'
  | 'refrigerantFlow'
  | 'kwlBalance'
  | 'airCoilPower'
  | 'ductPressureDrop'
  | 'soundLevel'
  | 'pvString'
  | 'conduitFill'
  | 'cabinetCooling'
  | 'motorProtection'
  | 'voltageDivider'
  | 's0Pulse'
  | 'rs485Bus'
  | 'hysteresisCheck'
  | 'pipeVolume'
  | 'radiatorPower'
  | 'pumpPower'
  | 'dhwCalc'
  | 'refrigerantPipeVolume'
  | 'bivalencePoint'
  | 'gwpCompare'
  | 'defrostCheck'
  | 'fanAffinity'
  | 'ductSurface'
  | 'airMixing'
  | 'sfpValue'
  | 'upsRuntime'
  | 'evCharging'
  | 'cableWeight'
  | 'powerSupply24v'
  | 'lightingCalc'
  | 'pvAutarky'
  | 'actuatorPosition'
  | 'pwmCalc'
  | 'bitmaskDecoder'
  | 'heatMeterCheck'
  | 'sensorTolerance'
  | 'barometricAltitude'
  | 'ufhPipeLength'
  | 'thermalExpansion'
  | 'pipeHeatLoss'
  | 'circulationLoss'
  | 'wpBufferSizing'
  | 'pressureTest'
  | 'vacuumUnits'
  | 'n2PressureTemp'
  | 'jazCalc'
  | 'compressionRatio'
  | 'acNoiseNeighbor'
  | 'coldRoomLoad'
  | 'co2Ventilation'
  | 'filterEnergyCost'
  | 'airDensity'
  | 'airDiffuser'
  | 'humidificationCalc'
  | 'din1946Flow'
  | 'circulatorSizing'
  | 'npshCheck'
  | 'pumpReplacement'
  | 'pumpAffinity'
  | 'boosterPump'
  | 'pumpGlycolCorrection'
  | 'dualPump'
  | 'pumpTypeDecoder'
  | 'lambdaSchemes'
  | 'fuehlerFroeling'
  | 'fuehlerBroetje'
  | 'fuehlerLambda'
  | 'fuehlerBosch'
  | 'fuehlerSuche'
  | 'fehlercodeFroeling'
  | 'fehlercodeBroetje'
  | 'fehlercodeLambda'
  | 'fehlercodeBosch'
  | 'fehlercodeBuderus'
  | 'fehlercodeViessmann'
  | 'fehlercodeVaillant'
  | 'fehlercodeDaikin'
  | 'fehlercodeMitsubishi'
  | 'fehlercodeSuche';

export interface ModuleDefinition {
  id: ModuleId;
  title: string;
  subtitle: string;
  icon: string;
  /** Genau eine Kategorie pro Modul. */
  category: CategoryId;
  /** Praxis-Suchbegriffe, klein geschrieben. */
  keywords: string[];
  component: ComponentType;
  /** Unfertig: Rechner ist unsichtbar, bis die BETA-PIN eingegeben wurde. */
  beta?: boolean;
}

export const MODULES: readonly ModuleDefinition[] = [
  {
    id: 'cable',
    title: 'Leitungsquerschnitt & Δu',
    subtitle: 'DC, 1-phasig AC, 3-phasig Drehstrom',
    icon: 'bolt',
    category: 'elektro',
    keywords: [
      'kabel',
      'querschnitt',
      'spannungsfall',
      'strom',
      'leistung',
      'vde',
      '24v',
      '230v',
      '400v',
    ],
    component: VoltageDropCalculator,
  },
  {
    id: 'sensor',
    title: 'NTC / PTC Fühler',
    subtitle: 'Temperatur ↔ Widerstand für MSR-Fühler',
    icon: 'thermostat',
    category: 'msr',
    keywords: [
      'pt1000',
      'pt100',
      'ntc',
      'kty',
      'ni1000',
      'widerstand',
      'temperatur',
      'sensor',
      'ohm',
    ],
    component: SensorCalculator,
  },
  {
    id: 'thermal',
    title: 'Wärmeleistung & Volumenstrom',
    subtitle: 'Q, V̇ oder ΔT berechnen, Wasser und Glykol',
    icon: 'water_drop',
    category: 'hydraulik',
    keywords: [
      'wärmeleistung',
      'volumenstrom',
      'durchfluss',
      'spreizung',
      'delta t',
      'glykol',
      'sole',
      'wärmepumpe',
      'heizkreis',
      'liter',
    ],
    component: ThermalPowerCalculator,
  },
  {
    id: 'mag',
    title: 'MAG-Auslegung',
    subtitle: 'Ausdehnungsgefäß nach DIN EN 12828 / VDI 4708',
    icon: 'propane_tank',
    category: 'hydraulik',
    keywords: [
      'mag',
      'ausdehnungsgefäß',
      'vordruck',
      'fülldruck',
      'sicherheitsventil',
      'din 12828',
      'vdi 4708',
      'heizung',
      'wärmepumpe',
      'puffer',
    ],
    component: MagCalculator,
  },
  {
    id: 'ventilation',
    title: 'Kanalquerschnitt & Luftgeschwindigkeit',
    subtitle: 'Rundrohr DN und Rechteckkanal, Geschwindigkeit oder DN ermitteln',
    icon: 'air',
    category: 'lueftung',
    keywords: [
      'lüftung',
      'kwl',
      'rlt',
      'kanal',
      'wickelfalzrohr',
      'dn',
      'luftgeschwindigkeit',
      'volumenstrom',
      'rechteckkanal',
      'querschnitt',
    ],
    component: VentilationCalculator,
  },
  {
    id: 'fgas',
    title: 'F-Gas & CO₂-Äquivalent',
    subtitle: 'CO₂e, Prüfintervall und Logbuchpflicht nach EU-VO 2024/573',
    icon: 'ac_unit',
    category: 'klima',
    keywords: [
      'fgas',
      'f-gas',
      'co2',
      'gwp',
      'kältemittel',
      'dichtheitsprüfung',
      'r32',
      'r410a',
      'r454b',
      'r290',
      'klima',
      'wärmepumpe',
      'leckage',
    ],
    component: FGasCalculator,
  },
  {
    id: 'powerCurrent',
    title: 'Leistung & Strom',
    subtitle: 'Strom oder Leistung, 1~ 230 V und 3~ 400 V, LS-Schalter',
    icon: 'bolt',
    category: 'elektro',
    keywords: [
      'strom',
      'leistung',
      'ampere',
      'kilowatt',
      'kw',
      'cos phi',
      'cosphi',
      'drehstrom',
      'wechselstrom',
      'ls-schalter',
      'sicherung',
      'scheinleistung',
      'heizstab',
      'motor',
    ],
    component: PowerCurrentCalculator,
  },
  {
    id: 'analogSignal',
    title: 'Normsignal-Umrechner',
    subtitle: '0–10 V, 2–10 V, 0–20 mA, 4–20 mA ↔ Messwert',
    icon: 'tune',
    category: 'msr',
    keywords: [
      'normsignal',
      '4-20ma',
      '0-10v',
      '2-10v',
      '0-20ma',
      'analog',
      'signal',
      'drahtbruch',
      'live zero',
      'messbereich',
      'sensor',
      'transmitter',
      'druck',
      'temperatur',
    ],
    component: AnalogSignalCalculator,
  },
  {
    id: 'superheat',
    title: 'Überhitzung & Unterkühlung',
    subtitle: 'ΔT ÜH und ΔT UK mit Ampel und Diagnose',
    icon: 'thermostat',
    category: 'klima',
    keywords: [
      'überhitzung',
      'unterkühlung',
      'superheat',
      'subcooling',
      'eev',
      'expansionsventil',
      'saugleitung',
      'verdampfung',
      'verflüssigung',
      'kälte',
      'klima',
      'wärmepumpe',
      'kältemittel',
      'flashgas',
    ],
    component: SuperheatCalculator,
  },
  {
    id: 'pipeSizing',
    title: 'Rohrdimensionierung',
    subtitle: 'Fließgeschwindigkeit für Kupfer, Verbundrohr und Stahl',
    icon: 'water_drop',
    category: 'hydraulik',
    keywords: [
      'rohr',
      'rohrdimension',
      'fließgeschwindigkeit',
      'kupfer',
      'verbundrohr',
      'pex',
      'viega',
      'profipress',
      'prestabo',
      'sanpress',
      'raxofix',
      'edelstahl',
      'c-stahl',
      'dn',
      'volumenstrom',
      'heizkreis',
      'geräusche',
      'innendurchmesser',
    ],
    component: PipeSizingCalculator,
  },
  {
    id: 'airChange',
    title: 'Luftwechselrate & Volumenstrom',
    subtitle: 'V̇ aus Raumvolumen und n, oder n aus V̇',
    icon: 'cyclone',
    category: 'lueftung',
    keywords: [
      'luftwechsel',
      'luftwechselrate',
      'volumenstrom',
      'raumvolumen',
      'lüftung',
      'kwl',
      'bad',
      'küche',
      'büro',
      'wohnraum',
      'abluft',
      'zuluft',
      'raumhöhe',
    ],
    component: AirChangeCalculator,
  },
  {
    id: 'ohmsLaw',
    title: 'Ohmsches Gesetz',
    subtitle: 'U, I, R und P aus zwei bekannten Größen',
    icon: 'electric_meter',
    category: 'elektro',
    keywords: [
      'ohm',
      'ohmsches gesetz',
      'spannung',
      'strom',
      'widerstand',
      'leistung',
      'volt',
      'ampere',
      'watt',
    ],
    component: OhmsLawCalculator,
  },
  {
    id: 'energyCost',
    title: 'Stromkosten & Laufzeit',
    subtitle: 'Verbrauch und Kosten pro Tag, Monat und Jahr',
    icon: 'euro',
    category: 'elektro',
    keywords: [
      'stromkosten',
      'strompreis',
      'verbrauch',
      'kwh',
      'laufzeit',
      'betriebskosten',
      'energiekosten',
      'euro',
      'kosten',
    ],
    component: EnergyCostCalculator,
  },
  {
    id: 'heatingCurve',
    title: 'Heizkurve / Vorlauftemperatur',
    subtitle: 'Vorlauf aus Außentemperatur, Neigung und Niveau',
    icon: 'show_chart',
    category: 'msr',
    keywords: [
      'heizkurve',
      'vorlauftemperatur',
      'neigung',
      'steilheit',
      'niveau',
      'außentemperatur',
      'wärmepumpe',
      'fußbodenheizung',
      'radiator',
      'regelung',
    ],
    component: HeatingCurveCalculator,
  },
  {
    id: 'dewPoint',
    title: 'Taupunkt & Kondensation',
    subtitle: 'Taupunkt, absolute Feuchte und Kondensationsgefahr',
    icon: 'dew_point',
    category: 'msr',
    keywords: [
      'taupunkt',
      'kondensat',
      'kondensation',
      'luftfeuchte',
      'feuchte',
      'magnus',
      'tauwasser',
      'schimmel',
      'oberflächentemperatur',
      'rohr',
    ],
    component: DewPointCalculator,
  },
  {
    id: 'kvValue',
    title: 'kv-Wert & Ventilauslegung',
    subtitle: 'kv, Δp oder Volumenstrom für Ventile',
    icon: 'valve',
    category: 'hydraulik',
    keywords: [
      'kv',
      'kv-wert',
      'ventil',
      'differenzdruck',
      'druckverlust',
      'regelventil',
      'hydraulischer abgleich',
      'volumenstrom',
      'mbar',
      'bar',
    ],
    component: KvValueCalculator,
  },
  {
    id: 'mixingTemp',
    title: 'Mischwassertemperatur',
    subtitle: 'Mischtemperatur oder Mischverhältnis',
    icon: 'thermostat_auto',
    category: 'hydraulik',
    keywords: [
      'mischwasser',
      'mischtemperatur',
      'mischverhältnis',
      'mischer',
      'warmwasser',
      'kaltwasser',
      'thermostat',
      'brauchwasser',
      'trinkwasser',
    ],
    component: MixingTempCalculator,
  },
  {
    id: 'coolingLoad',
    title: 'Kühllast-Überschlag',
    subtitle: 'Kühllast in kW und BTU/h mit Geräteklasse',
    icon: 'mode_cool',
    category: 'klima',
    keywords: [
      'kühllast',
      'klimagerät',
      'split',
      'klima',
      'btu',
      'kühlung',
      'geräteklasse',
      'raumkühlung',
      'kühlleistung',
    ],
    component: CoolingLoadCalculator,
  },
  {
    id: 'refrigerantCharge',
    title: 'Kältemittel-Nachfüllmenge',
    subtitle: 'Zusatzfüllung für verlängerte Leitungen',
    icon: 'propane_tank',
    category: 'klima',
    keywords: [
      'nachfüllmenge',
      'kältemittel',
      'leitungslänge',
      'zusatzfüllung',
      'split',
      'klima',
      'füllmenge',
      'g/m',
      'nachfüllen',
    ],
    component: RefrigerantChargeCalculator,
  },
  {
    id: 'heatRecovery',
    title: 'WRG-Wirkungsgrad',
    subtitle: 'Temperaturänderungsgrad der Wärmerückgewinnung',
    icon: 'sync_alt',
    category: 'lueftung',
    keywords: [
      'wrg',
      'wärmerückgewinnung',
      'wirkungsgrad',
      'temperaturänderungsgrad',
      'kwl',
      'lüftung',
      'rückwärmzahl',
      'zuluft',
      'abluft',
      'außenluft',
    ],
    component: HeatRecoveryCalculator,
  },
  {
    id: 'hvacUnits',
    title: 'Druck- & Volumenstrom-Umrechner',
    subtitle: 'Pa, mbar, bar, psi, mmWS, m³/h, l/s, CFM',
    icon: 'swap_horiz',
    category: 'lueftung',
    keywords: [
      'umrechner',
      'einheiten',
      'druck',
      'pascal',
      'pa',
      'mbar',
      'bar',
      'psi',
      'mmws',
      'cfm',
      'volumenstrom',
      'm³/h',
      'l/s',
      'umrechnen',
    ],
    component: HvacUnitsCalculator,
  },
  {
    id: 'batteryCharge',
    title: 'Speicher-Ladezeit & Restlaufzeit',
    subtitle: 'Dauer aus Kapazität, SoC, Leistung und Wirkungsgrad',
    icon: 'battery_charging_full',
    category: 'elektro',
    keywords: [
      'speicher',
      'batterie',
      'ladezeit',
      'restlaufzeit',
      'soc',
      'wallbox',
      'pv',
      'heimspeicher',
      'kwh',
      'laden',
      'entladen',
    ],
    component: BatteryChargeCalculator,
  },
  {
    id: 'enwg14a',
    title: '§ 14a EnWG Dimmen',
    subtitle: 'Mindestleistung bei Netzdimmung und Strom je Phase',
    icon: 'electric_bolt',
    category: 'elektro',
    keywords: [
      '14a',
      'enwg',
      'dimmen',
      'steuve',
      'wärmepumpe',
      'wallbox',
      'netzbetreiber',
      'mindestleistung',
      '4,2 kw',
    ],
    component: Enwg14aCalculator,
  },
  {
    id: 'shortCircuit',
    title: 'Schleifenimpedanz & Kurzschlussstrom',
    subtitle: 'Ik, Zs max und Abschaltbedingung nach VDE 0100-600',
    icon: 'flash_on',
    category: 'elektro',
    keywords: [
      'schleifenimpedanz',
      'kurzschlussstrom',
      'zs',
      'ik',
      'ls-schalter',
      'vde 0100',
      'abschaltbedingung',
      'charakteristik',
      'b16',
      'messung',
      'prüfung',
    ],
    component: ShortCircuitCalculator,
  },
  {
    id: 'reactivePower',
    title: 'Blindleistung & Kondensator',
    subtitle: 'Kompensationsleistung in kvar und Kapazität in µF',
    icon: 'waves',
    category: 'elektro',
    keywords: [
      'blindleistung',
      'kompensation',
      'kondensator',
      'cos phi',
      'kvar',
      'motor',
      'phasenschieber',
      'µf',
      'mikrofarad',
    ],
    component: ReactivePowerCalculator,
  },
  {
    id: 'modbusConverter',
    title: 'Modbus Register-Umrechner',
    subtitle: '16-Bit-Register als Dezimal, Hex, Binär und skaliert',
    icon: 'memory',
    category: 'msr',
    keywords: [
      'modbus',
      'register',
      'hex',
      'binär',
      'int16',
      'uint16',
      'zweierkomplement',
      'skalierung',
      'gateway',
      'bus',
    ],
    component: ModbusConverterCalculator,
  },
  {
    id: 'pidStep',
    title: 'PID-Regler & Stellgrad',
    subtitle: 'P-Stellgrad aus Soll, Ist und Proportionalband',
    icon: 'sliders',
    category: 'msr',
    keywords: [
      'pid',
      'regler',
      'stellgrad',
      'proportionalband',
      'xp',
      'kp',
      'regelabweichung',
      'stellsignal',
      '0-10v',
      '4-20ma',
      'ventil',
    ],
    component: PidStepCalculator,
  },
  {
    id: 'resistorNetwork',
    title: 'Widerstand Reihe & Parallel',
    subtitle: 'Gesamtwiderstand aus zwei bis vier Widerständen',
    icon: 'linear_scale',
    category: 'msr',
    keywords: [
      'widerstand',
      'reihenschaltung',
      'parallelschaltung',
      'rs485',
      'abschlusswiderstand',
      'ohm',
      '120 ohm',
      'netzwerk',
    ],
    component: ResistorNetworkCalculator,
  },
  {
    id: 'sensorCableError',
    title: 'Fühler-Leitungsfehler (2-Leiter)',
    subtitle: 'Temperaturfehler durch Leitungswiderstand',
    icon: 'cable',
    category: 'msr',
    keywords: [
      'leitungsfehler',
      '2-leiter',
      'pt100',
      'pt1000',
      'ni1000',
      'fühler',
      'kabellänge',
      'leitungswiderstand',
      'messfehler',
      'temperaturfühler',
    ],
    component: SensorCableErrorCalculator,
  },
  {
    id: 'bufferTank',
    title: 'Pufferspeicher & Aufheizzeit',
    subtitle: 'Wärmeinhalt und Aufheizzeit eines Speichers',
    icon: 'propane',
    category: 'hydraulik',
    keywords: [
      'pufferspeicher',
      'speicher',
      'aufheizzeit',
      'wärmemenge',
      'wärmepumpe',
      'kwh',
      'liter',
      'warmwasser',
      'heizwasser',
    ],
    component: BufferTankCalculator,
  },
  {
    id: 'heatingLoad',
    title: 'Heizlast-Überschlag',
    subtitle: 'Heizlast und WP-Leistungsklasse aus Fläche und Standard',
    icon: 'home',
    category: 'hydraulik',
    keywords: [
      'heizlast',
      'überschlag',
      'wärmepumpe',
      'gebäudestandard',
      'altbau',
      'neubau',
      'kfw',
      'w/m²',
      'auslegung',
      'wp-größe',
    ],
    component: HeatingLoadCalculator,
  },
  {
    id: 'hydraulicBalance',
    title: 'Hydraulischer Abgleich',
    subtitle: 'Volumenstrom und kv-Wert je Heizkörper',
    icon: 'tune',
    category: 'hydraulik',
    keywords: [
      'hydraulischer abgleich',
      'heizkörper',
      'voreinstellung',
      'thermostatventil',
      'kv',
      'volumenstrom',
      'spreizung',
      'fußbodenheizung',
      'strangregulierventil',
    ],
    component: HydraulicBalanceCalculator,
  },
  {
    id: 'glycolMix',
    title: 'Glykol-Frostschutz-Mischer',
    subtitle: 'Konzentrat und Wasser für den Ziel-Frostschutz',
    icon: 'ac_unit',
    category: 'hydraulik',
    keywords: [
      'glykol',
      'frostschutz',
      'ethylenglykol',
      'propylenglykol',
      'sole',
      'wärmeträger',
      'mischung',
      'solar',
      'wärmepumpe',
      'kälteträger',
    ],
    component: GlycolMixCalculator,
  },
  {
    id: 'ptChart',
    title: 'Druck-Temperatur-Rechner P/T',
    subtitle: 'Sättigungstemperatur und -druck für Kältemittel',
    icon: 'speed',
    category: 'klima',
    keywords: [
      'druck',
      'temperatur',
      'p/t',
      'sättigung',
      'verdampfungstemperatur',
      'verflüssigungstemperatur',
      'manometer',
      'r32',
      'r410a',
      'r454b',
      'r290',
      'r134a',
      'r404a',
      'r407c',
      'taupunkt',
      'siedepunkt',
    ],
    component: PtChartCalculator,
  },
  {
    id: 'copEer',
    title: 'COP / EER & Wärmepreis',
    subtitle: 'Leistungszahl und effektiver Wärmepreis',
    icon: 'eco',
    category: 'klima',
    keywords: [
      'cop',
      'eer',
      'leistungszahl',
      'wärmepreis',
      'jaz',
      'effizienz',
      'wärmepumpe',
      'stromkosten',
      'kältepreis',
    ],
    component: CopEerCalculator,
  },
  {
    id: 'condensateCalc',
    title: 'Kondensat-Anfall',
    subtitle: 'Kondensatmenge am Kühlregister in l/h',
    icon: 'water',
    category: 'klima',
    keywords: [
      'kondensat',
      'kondensatmenge',
      'entfeuchtung',
      'kühlregister',
      'feuchte',
      'kondensatpumpe',
      'klimagerät',
      'wasser',
      'abtauen',
    ],
    component: CondensateCalcCalculator,
  },
  {
    id: 'refrigerantFlow',
    title: 'Kältemittel-Massenstrom',
    subtitle: 'Massenstrom aus Kälteleistung und Enthalpiedifferenz',
    icon: 'air',
    category: 'klima',
    keywords: [
      'massenstrom',
      'kältemittel',
      'enthalpie',
      'kälteleistung',
      'kreislauf',
      'kg/h',
      'g/s',
      'verdichter',
      'auslegung',
    ],
    component: RefrigerantFlowCalculator,
  },
  {
    id: 'kwlBalance',
    title: 'KWL-Luftmengen-Balance',
    subtitle: 'Zuluft gegen Abluft mit Ampel',
    icon: 'balance',
    category: 'lueftung',
    keywords: [
      'kwl',
      'balance',
      'luftmengen',
      'zuluft',
      'abluft',
      'abgleich',
      'differenz',
      'einregulierung',
      'lüftungsanlage',
      'wohnraumlüftung',
    ],
    component: KwlBalanceCalculator,
  },
  {
    id: 'airCoilPower',
    title: 'Luft-Registerleistung',
    subtitle: 'Leistung oder Austrittstemperatur eines Registers',
    icon: 'hvac',
    category: 'lueftung',
    keywords: [
      'register',
      'lufterhitzer',
      'luftkühler',
      'nacherhitzer',
      'vorerhitzer',
      'heizregister',
      'kühlregister',
      'leistung',
      'austrittstemperatur',
      'rlt',
      '0,34',
    ],
    component: AirCoilPowerCalculator,
  },
  {
    id: 'ductPressureDrop',
    title: 'Kanal-Druckverlust-Überschlag',
    subtitle: 'Druckverlust aus Länge, Durchmesser und Bögen',
    icon: 'compress',
    category: 'lueftung',
    keywords: [
      'druckverlust',
      'kanal',
      'rohrreibung',
      'bogen',
      'zeta',
      'dynamischer druck',
      'pa',
      'lüftung',
      'widerstand',
      'ventilator',
    ],
    component: DuctPressureDropCalculator,
  },
  {
    id: 'soundLevel',
    title: 'Schallpegel-Addition & Abstand',
    subtitle: 'Pegel addieren und auf anderen Abstand umrechnen',
    icon: 'volume_up',
    category: 'lueftung',
    keywords: [
      'schall',
      'schallpegel',
      'db',
      'dba',
      'lautstärke',
      'addition',
      'abstand',
      'außengerät',
      'schallschutz',
      'geräusch',
      'tia',
    ],
    component: SoundLevelCalculator,
  },
  {
    id: 'pvString',
    title: 'PV-String-Leerlaufspannung',
    subtitle: 'String-Spannung bei Kälte und maximale Modulanzahl',
    icon: 'solar_power',
    category: 'elektro',
    keywords: [
      'pv',
      'photovoltaik',
      'string',
      'leerlaufspannung',
      'uoc',
      'wechselrichter',
      'modul',
      'temperaturkoeffizient',
      'überspannung',
      'kälte',
    ],
    component: PvStringCalculator,
  },
  {
    id: 'conduitFill',
    title: 'Leerrohr- & Kanal-Füllgrad',
    subtitle: 'Füllgrad von Rohr oder Kabelkanal mit Ampel',
    icon: 'view_in_ar',
    category: 'elektro',
    keywords: [
      'leerrohr',
      'kabelkanal',
      'füllgrad',
      'kabel',
      'nym',
      'cat7',
      'installationsrohr',
      'm25',
      'belegung',
      'kanal',
    ],
    component: ConduitFillCalculator,
  },
  {
    id: 'cabinetCooling',
    title: 'Schaltschrank-Verlustleistung & Lüfter',
    subtitle: 'Eigenabfuhr und Filterlüfter-Volumenstrom',
    icon: 'developer_board',
    category: 'elektro',
    keywords: [
      'schaltschrank',
      'verlustleistung',
      'lüfter',
      'filterlüfter',
      'kühlung',
      'iec 60890',
      'wärmeabfuhr',
      'schrank',
      'steuerung',
      'innentemperatur',
    ],
    component: CabinetCoolingCalculator,
  },
  {
    id: 'motorProtection',
    title: 'Motorschutz & Anlaufstrom',
    subtitle: 'Nennstrom und Anlaufstrom nach Anlaufart',
    icon: 'settings_power',
    category: 'elektro',
    keywords: [
      'motor',
      'motorschutz',
      'anlaufstrom',
      'nennstrom',
      'stern-dreieck',
      'sanftanlauf',
      'direktanlauf',
      'frequenzumrichter',
      'fu',
      'drehstrom',
    ],
    component: MotorProtectionCalculator,
  },
  {
    id: 'voltageDivider',
    title: 'Spannungsteiler',
    subtitle: 'Ausgangsspannung, Strom und Verlustleistung',
    icon: 'call_split',
    category: 'msr',
    keywords: [
      'spannungsteiler',
      'widerstand',
      'ausgangsspannung',
      'teiler',
      'verlustleistung',
      '24v',
      '10v',
      'pegel',
      'messspannung',
    ],
    component: VoltageDividerCalculator,
  },
  {
    id: 's0Pulse',
    title: 'S0-Impulszähler-Rechner',
    subtitle: 'Leistung aus Impulsen und Zählerkonstante',
    icon: 'sensors',
    category: 'msr',
    keywords: [
      's0',
      'impuls',
      'impulszähler',
      'zählerkonstante',
      'imp/kwh',
      'stromzähler',
      'leistung',
      'energiezähler',
      'pulse',
      'zähler',
    ],
    component: S0PulseCalculator,
  },
  {
    id: 'rs485Bus',
    title: 'RS485 / Modbus-Buscheck',
    subtitle: 'Teilnehmerzahl, Buslänge und Abschluss prüfen',
    icon: 'lan',
    category: 'msr',
    keywords: [
      'rs485',
      'modbus',
      'bus',
      'baudrate',
      'teilnehmer',
      'buslänge',
      'abschlusswiderstand',
      '120 ohm',
      'transceiver',
      'unit load',
    ],
    component: Rs485BusCalculator,
  },
  {
    id: 'hysteresisCheck',
    title: 'Zweipunkt-Regler / Hysterese',
    subtitle: 'Ein- und Ausschaltpunkt und aktueller Zustand',
    icon: 'toggle_on',
    category: 'msr',
    keywords: [
      'hysterese',
      'zweipunkt',
      'regler',
      'thermostat',
      'schaltpunkt',
      'einschaltpunkt',
      'ausschaltpunkt',
      'schaltdifferenz',
      'heizen',
      'kühlen',
    ],
    component: HysteresisCheckCalculator,
  },
  {
    id: 'pipeVolume',
    title: 'Rohr-Wasserinhalt',
    subtitle: 'Liter je Meter und Gesamtwasserinhalt',
    icon: 'opacity',
    category: 'hydraulik',
    keywords: [
      'wasserinhalt',
      'rohrinhalt',
      'liter pro meter',
      'viega',
      'profipress',
      'prestabo',
      'sanpress',
      'raxofix',
      'anlagenvolumen',
      'füllmenge',
    ],
    component: PipeVolumeCalculator,
  },
  {
    id: 'radiatorPower',
    title: 'Heizkörper-Leistungsumrechnung',
    subtitle: 'Leistung bei geänderten Systemtemperaturen',
    icon: 'heat',
    category: 'hydraulik',
    keywords: [
      'heizkörper',
      'normleistung',
      'heizkörperexponent',
      'vorlauftemperatur',
      'niedertemperatur',
      'wärmepumpe',
      'übertemperatur',
      'en 442',
      '75/65',
      'leistungsumrechnung',
    ],
    component: RadiatorPowerCalculator,
  },
  {
    id: 'pumpPower',
    title: 'Pumpenleistung & Strombedarf',
    subtitle: 'Hydraulische und elektrische Leistung, Jahreskosten',
    icon: 'cyclone',
    category: 'pumpen',
    keywords: [
      'pumpe',
      'pumpenleistung',
      'förderhöhe',
      'förderstrom',
      'wirkungsgrad',
      'strombedarf',
      'umwälzpumpe',
      'stromkosten',
      'hydraulische leistung',
    ],
    component: PumpPowerCalculator,
  },
  {
    id: 'dhwCalc',
    title: 'Warmwasser-Mischmenge',
    subtitle: 'Nutzbare Mischwassermenge und Duschvorgänge',
    icon: 'shower',
    category: 'hydraulik',
    keywords: [
      'warmwasser',
      'mischwasser',
      'speicher',
      'dusche',
      'duschvorgänge',
      'zapftemperatur',
      'trinkwasser',
      'boiler',
      'ww',
      'speichertemperatur',
    ],
    component: DhwCalcCalculator,
  },
  {
    id: 'refrigerantPipeVolume',
    title: 'Kältemittel-Rohrinhalt',
    subtitle: 'Innenvolumen von Flüssigkeits- und Saugleitung',
    icon: 'straighten',
    category: 'klima',
    keywords: [
      'rohrinhalt',
      'kältemittel',
      'saugleitung',
      'flüssigkeitsleitung',
      'zoll',
      'kupferrohr',
      'leitungsvolumen',
      'split',
      'innenvolumen',
      'füllmenge',
    ],
    component: RefrigerantPipeVolumeCalculator,
  },
  {
    id: 'bivalencePoint',
    title: 'Bivalenzpunkt-Abschätzung',
    subtitle: 'Schnittpunkt aus Heizlast und WP-Leistung',
    icon: 'thermostat',
    category: 'klima',
    keywords: [
      'bivalenzpunkt',
      'bivalent',
      'wärmepumpe',
      'heizstab',
      'heizlast',
      'heizgrenze',
      'nat',
      'norm-außentemperatur',
      'zusatzheizung',
      'kennlinie',
    ],
    component: BivalencePointCalculator,
  },
  {
    id: 'gwpCompare',
    title: 'GWP-Vergleich Alt vs. Neu',
    subtitle: 'CO₂-Äquivalent bei Kältemittelwechsel',
    icon: 'compare_arrows',
    category: 'klima',
    keywords: [
      'gwp',
      'vergleich',
      'kältemittel',
      'co2',
      'umrüstung',
      'r410a',
      'r32',
      'f-gas',
      'einsparung',
      'retrofit',
      'umstellung',
    ],
    component: GwpCompareCalculator,
  },
  {
    id: 'defrostCheck',
    title: 'Abtau- & Vereisungs-Check',
    subtitle: 'Vereisungsrisiko am Verdampfer',
    icon: 'ac_unit',
    category: 'klima',
    keywords: [
      'abtauen',
      'vereisung',
      'eis',
      'verdampfer',
      'luft-wärmepumpe',
      'taupunkt',
      'abtauung',
      'frost',
      'außengerät',
      'luftfeuchte',
    ],
    component: DefrostCheckCalculator,
  },
  {
    id: 'fanAffinity',
    title: 'Ventilator-Affinitätsgesetze',
    subtitle: 'Volumenstrom, Druck und Leistung bei neuer Drehzahl',
    icon: 'toys',
    category: 'lueftung',
    keywords: [
      'ventilator',
      'affinität',
      'affinitätsgesetze',
      'drehzahl',
      'frequenz',
      'fu',
      'volumenstrom',
      'leistung',
      'druck',
      'lüfter',
      'ec-ventilator',
    ],
    component: FanAffinityCalculator,
  },
  {
    id: 'ductSurface',
    title: 'Kanaloberfläche & Dämmfläche',
    subtitle: 'Mantelfläche und Bestellfläche mit Verschnitt',
    icon: 'layers',
    category: 'lueftung',
    keywords: [
      'kanaloberfläche',
      'dämmfläche',
      'dämmung',
      'mantelfläche',
      'verschnitt',
      'wickelfalzrohr',
      'rechteckkanal',
      'isolierung',
      'aufmaß',
      'material',
    ],
    component: DuctSurfaceCalculator,
  },
  {
    id: 'airMixing',
    title: 'Mischluft-Temperatur',
    subtitle: 'Mischlufttemperatur und Mischungsverhältnis',
    icon: 'merge',
    category: 'lueftung',
    keywords: [
      'mischluft',
      'mischlufttemperatur',
      'umluft',
      'außenluft',
      'mischkammer',
      'rlt',
      'mischung',
      'luftstrom',
      'mischungsverhältnis',
      'temperatur',
    ],
    component: AirMixingCalculator,
  },
  {
    id: 'sfpValue',
    title: 'Ventilator-SFP-Wert',
    subtitle: 'SFP und Klasse nach DIN EN 16798',
    icon: 'speed',
    category: 'lueftung',
    keywords: [
      'sfp',
      'specific fan power',
      'ventilator',
      'energieeffizienz',
      'din en 16798',
      'wh/m³',
      'leistungsaufnahme',
      'lüftungsgerät',
      'kwl',
      'effizienzklasse',
    ],
    component: SfpValueCalculator,
  },
  {
    id: 'upsRuntime',
    title: 'USV-Überbrückungszeit',
    subtitle: 'Laufzeit aus Batteriekapazität, Last und Entladetiefe',
    icon: 'battery_alert',
    category: 'elektro',
    keywords: [
      'usv',
      'überbrückungszeit',
      'batterie',
      'akku',
      'laufzeit',
      'notstrom',
      'entladetiefe',
      'ah',
      'backup',
      'pufferzeit',
    ],
    component: UpsRuntimeCalculator,
  },
  {
    id: 'evCharging',
    title: 'Wallbox-Ladezeit & Reichweite',
    subtitle: 'Ladedauer, geladene kWh und nachgeladene Kilometer',
    icon: 'ev_station',
    category: 'elektro',
    keywords: [
      'wallbox',
      'ladezeit',
      'elektroauto',
      'reichweite',
      'soc',
      'ladeleistung',
      'e-auto',
      'laden',
      'akku',
      'kwh',
    ],
    component: EvChargingCalculator,
  },
  {
    id: 'cableWeight',
    title: 'Kabelgewicht & Kupferanteil',
    subtitle: 'Gesamt- und Kupfergewicht nach Kabeltyp und Länge',
    icon: 'scale',
    category: 'elektro',
    keywords: [
      'kabelgewicht',
      'kupfer',
      'kupferzahl',
      'nym',
      'nyy',
      'ysly',
      'mantelleitung',
      'gewicht',
      'schrott',
      'kupferanteil',
    ],
    component: CableWeightCalculator,
  },
  {
    id: 'powerSupply24v',
    title: '24-V-Netzteil-Auslegung',
    subtitle: 'Gesamtstrom, Reserve und passendes Hutschienennetzteil',
    icon: 'power',
    category: 'elektro',
    keywords: [
      'netzteil',
      '24v',
      'hutschiene',
      'stromversorgung',
      'verbraucherliste',
      'reserve',
      'auslastung',
      'dc',
      'steuerung',
      'auslegung',
    ],
    component: PowerSupply24vCalculator,
  },
  {
    id: 'lightingCalc',
    title: 'Beleuchtungsstärke & Leuchtenzahl',
    subtitle: 'Leuchten für Ziel-Lux nach Wirkungsgradverfahren',
    icon: 'lightbulb',
    category: 'elektro',
    keywords: [
      'beleuchtung',
      'lux',
      'leuchten',
      'lichtstrom',
      'lumen',
      'beleuchtungsstärke',
      'raumfläche',
      'licht',
      'büro',
      'werkstatt',
    ],
    component: LightingCalcCalculator,
  },
  {
    id: 'pvAutarky',
    title: 'PV-Autarkie-Überschlag',
    subtitle: 'Autarkiegrad und Ersparnis mit und ohne Speicher',
    icon: 'wb_sunny',
    category: 'elektro',
    keywords: [
      'pv',
      'autarkie',
      'eigenverbrauch',
      'speicher',
      'photovoltaik',
      'kwp',
      'ersparnis',
      'solar',
      'autarkiegrad',
      'stromspeicher',
    ],
    component: PvAutarkyCalculator,
  },
  {
    id: 'actuatorPosition',
    title: '3-Punkt-Stellventil & Laufzeit',
    subtitle: 'Neue Ventilstellung nach Auf- oder Zu-Impuls',
    icon: 'sync',
    category: 'msr',
    keywords: [
      'stellventil',
      '3-punkt',
      'laufzeit',
      'stellantrieb',
      'impuls',
      'ventilstellung',
      'auf zu',
      'stellmotor',
      'antrieb',
      'mischer',
    ],
    component: ActuatorPositionCalculator,
  },
  {
    id: 'pwmCalc',
    title: 'PWM-Tastgrad & Mittelspannung',
    subtitle: 'Periodendauer, Schaltzeiten und Mittelspannung',
    icon: 'graphic_eq',
    category: 'msr',
    keywords: [
      'pwm',
      'tastgrad',
      'duty cycle',
      'mittelspannung',
      'frequenz',
      'periodendauer',
      'pulsweite',
      'lüftersteuerung',
      'dimmen',
      'rechteck',
    ],
    component: PwmCalcCalculator,
  },
  {
    id: 'bitmaskDecoder',
    title: 'Bitmasken- & Statuswort-Decoder',
    subtitle: '16-Bit-Statuswort als Zahl oder Bit-Schalter',
    icon: 'grid_on',
    category: 'msr',
    keywords: [
      'bitmaske',
      'statuswort',
      'hex',
      'dezimal',
      'bit',
      'modbus',
      'register',
      'binär',
      'decoder',
      '16 bit',
    ],
    component: BitmaskDecoderCalculator,
  },
  {
    id: 'heatMeterCheck',
    title: 'Wärmemengenzähler-Check',
    subtitle: 'WMZ-Anzeige gegen Kontrollrechnung',
    icon: 'fact_check',
    category: 'msr',
    keywords: [
      'wärmemengenzähler',
      'wmz',
      'kontrollmessung',
      'abweichung',
      'volumenstrom',
      'spreizung',
      'zähler',
      'kontrolle',
      'leistung',
      'wärmemenge',
    ],
    component: HeatMeterCheckCalculator,
  },
  {
    id: 'sensorTolerance',
    title: 'Pt100 / Pt1000 Toleranzklasse',
    subtitle: 'Zulässige Fühlerabweichung nach IEC 60751',
    icon: 'straighten',
    category: 'msr',
    keywords: [
      'pt100',
      'pt1000',
      'toleranz',
      'klasse a',
      'klasse b',
      'iec 60751',
      'fühler',
      'temperaturfühler',
      'genauigkeit',
      'widerstandsthermometer',
    ],
    component: SensorToleranceCalculator,
  },
  {
    id: 'barometricAltitude',
    title: 'Barometrische Höhenkorrektur',
    subtitle: 'Luftdruck und Siedepunkt nach Höhe über Meer',
    icon: 'terrain',
    category: 'msr',
    keywords: [
      'luftdruck',
      'höhe',
      'barometrisch',
      'meereshöhe',
      'siedepunkt',
      'druckkorrektur',
      'hpa',
      'höhenformel',
      'atmosphäre',
      'normdruck',
    ],
    component: BarometricAltitudeCalculator,
  },
  {
    id: 'ufhPipeLength',
    title: 'FBH-Rohrlänge & Heizkreise',
    subtitle: 'Rohrlänge und Zahl der Heizkreise nach Fläche',
    icon: 'grid_4x4',
    category: 'hydraulik',
    keywords: [
      'fußbodenheizung',
      'fbh',
      'rohrlänge',
      'heizkreis',
      'verlegeabstand',
      'flächenheizung',
      'verlegung',
      'heizkreisverteiler',
      'anbindeleitung',
      'kreislänge',
    ],
    component: UfhPipeLengthCalculator,
  },
  {
    id: 'thermalExpansion',
    title: 'Rohr-Längenausdehnung',
    subtitle: 'Dehnung von Rohren bei Temperaturänderung',
    icon: 'unfold_more',
    category: 'hydraulik',
    keywords: [
      'längenausdehnung',
      'dehnung',
      'rohr',
      'dehnungsbogen',
      'kupfer',
      'pex',
      'temperaturdifferenz',
      'ausdehnung',
      'kompensator',
      'werkstoff',
    ],
    component: ThermalExpansionCalculator,
  },
  {
    id: 'pipeHeatLoss',
    title: 'Rohrdämmung & Wärmeverlust',
    subtitle: 'Verlust ungedämmt gegen gedämmt nach GEG',
    icon: 'thermostat',
    category: 'hydraulik',
    keywords: [
      'rohrdämmung',
      'wärmeverlust',
      'geg',
      'dämmung',
      'ungedämmt',
      'rohrleitung',
      'isolierung',
      'dämmstärke',
      'verlustkosten',
      'nennweite',
    ],
    component: PipeHeatLossCalculator,
  },
  {
    id: 'circulationLoss',
    title: 'Zirkulations-Wärmeverlust',
    subtitle: 'Verlustleistung, Jahresverlust und Kosten der Zirkulation',
    icon: 'loop',
    category: 'hydraulik',
    keywords: [
      'zirkulation',
      'zirkulationsleitung',
      'warmwasser',
      'wärmeverlust',
      'trinkwasser',
      'zirkulationspumpe',
      'dämmstandard',
      'laufzeit',
      'kosten',
      'verlust',
    ],
    component: CirculationLossCalculator,
  },
  {
    id: 'wpBufferSizing',
    title: 'WP-Sperrzeit-Pufferspeicher',
    subtitle: 'Mindestvolumen für die EVU-Sperrzeit',
    icon: 'hourglass_empty',
    category: 'hydraulik',
    keywords: [
      'pufferspeicher',
      'sperrzeit',
      'evu',
      'wärmepumpe',
      'speichervolumen',
      'puffer',
      'überbrückung',
      'sperre',
      'heizlast',
      'volumen',
    ],
    component: WpBufferSizingCalculator,
  },
  {
    id: 'pressureTest',
    title: 'Druckprobe-Prüfdruck',
    subtitle: 'Prüfdruck, Prüfzeit und Druckabfall',
    icon: 'verified',
    category: 'hydraulik',
    keywords: [
      'druckprobe',
      'prüfdruck',
      'dichtheitsprüfung',
      'abdrücken',
      'trinkwasser',
      'heizung',
      'fußbodenheizung',
      'din 18380',
      'din en 806',
      'druckabfall',
    ],
    component: PressureTestCalculator,
  },
  {
    id: 'vacuumUnits',
    title: 'Vakuum-Einheiten-Umrechner',
    subtitle: 'Micron, mbar, Pa und Torr mit Bewertung',
    icon: 'compress',
    category: 'klima',
    keywords: [
      'vakuum',
      'micron',
      'mbar',
      'torr',
      'evakuieren',
      'vakuumpumpe',
      'kälteanlage',
      'trocknung',
      'vakuumprüfung',
      'pascal',
    ],
    component: VacuumUnitsCalculator,
  },
  {
    id: 'n2PressureTemp',
    title: 'N₂-Druckprobe Temperaturkompensation',
    subtitle: 'Soll-Druck bei Temperaturänderung, Leck oder Drift',
    icon: 'science',
    category: 'klima',
    keywords: [
      'stickstoff',
      'n2',
      'druckprobe',
      'temperaturkompensation',
      'gay-lussac',
      'leck',
      'dichtheit',
      'kältemittelleitung',
      'temperaturdrift',
      'abdrücken',
    ],
    component: N2PressureTempCalculator,
  },
  {
    id: 'jazCalc',
    title: 'Wärmepumpen-JAZ-Rechner',
    subtitle: 'Jahresarbeitszahl mit Heizstab-Anteil',
    icon: 'eco',
    category: 'klima',
    keywords: [
      'jaz',
      'jahresarbeitszahl',
      'wärmepumpe',
      'heizstab',
      'effizienz',
      'stromverbrauch',
      'wärmemenge',
      'cop',
      'arbeitszahl',
      'bewertung',
    ],
    component: JazCalcCalculator,
  },
  {
    id: 'compressionRatio',
    title: 'Verdichter-Druckverhältnis',
    subtitle: 'Druckverhältnis aus Saug- und Hochdruck',
    icon: 'speed',
    category: 'klima',
    keywords: [
      'druckverhältnis',
      'verdichter',
      'kompressor',
      'saugdruck',
      'hochdruck',
      'heißgastemperatur',
      'kältekreis',
      'verdichtung',
      'absolutdruck',
      'pi',
    ],
    component: CompressionRatioCalculator,
  },
  {
    id: 'acNoiseNeighbor',
    title: 'TA-Lärm-Check Außengerät',
    subtitle: 'Pegel am Nachbarfenster gegen Nachtrichtwert',
    icon: 'hearing',
    category: 'klima',
    keywords: [
      'ta lärm',
      'schall',
      'nachbar',
      'außengerät',
      'schallleistung',
      'richtwert',
      'wohngebiet',
      'lärm',
      'nacht',
      'split',
    ],
    component: AcNoiseNeighborCalculator,
  },
  {
    id: 'coldRoomLoad',
    title: 'Kühlraum-Kühllast-Überschlag',
    subtitle: 'Überschlägige Kälteleistung für Kühl- und Tiefkühlräume',
    icon: 'kitchen',
    category: 'klima',
    keywords: [
      'kühlraum',
      'kühllast',
      'tiefkühlung',
      'kälteleistung',
      'normalkühlung',
      'tiefkühlraum',
      'kühlzelle',
      'überschlag',
      'türöffnung',
      'warenumsatz',
    ],
    component: ColdRoomLoadCalculator,
  },
  {
    id: 'co2Ventilation',
    title: 'CO₂-Konzentration & Frischluft',
    subtitle: 'CO₂ im Raum aus Personenzahl und Außenluft',
    icon: 'co2',
    category: 'lueftung',
    keywords: [
      'co2',
      'kohlendioxid',
      'frischluft',
      'ppm',
      'personen',
      'raumluft',
      'luftqualität',
      'außenluft',
      'pettenkofer',
      'klassenzimmer',
    ],
    component: Co2VentilationCalculator,
  },
  {
    id: 'filterEnergyCost',
    title: 'Filter-Energiekosten',
    subtitle: 'Jahresenergie und Kosten des Filter-Druckverlusts',
    icon: 'filter_alt',
    category: 'lueftung',
    keywords: [
      'filter',
      'energiekosten',
      'druckverlust',
      'ventilator',
      'betriebsstunden',
      'stromkosten',
      'filterwechsel',
      'verschmutzt',
      'lüftungsanlage',
      'wirkungsgrad',
    ],
    component: FilterEnergyCostCalculator,
  },
  {
    id: 'airDensity',
    title: 'Luftdichte-Korrektur',
    subtitle: 'Reale Luftdichte aus Temperatur und Höhe',
    icon: 'air',
    category: 'lueftung',
    keywords: [
      'luftdichte',
      'dichte',
      'temperatur',
      'höhe',
      'normluft',
      'korrekturfaktor',
      'luftdruck',
      'volumenstrom',
      'kg/m³',
      'dichtekorrektur',
    ],
    component: AirDensityCalculator,
  },
  {
    id: 'airDiffuser',
    title: 'Auslass-Geschwindigkeit',
    subtitle: 'Austrittsgeschwindigkeit am Luftauslass',
    icon: 'air_purifier_gen',
    category: 'lueftung',
    keywords: [
      'luftauslass',
      'austrittsgeschwindigkeit',
      'zugluft',
      'ventil',
      'tellerventil',
      'auslass',
      'zugfrei',
      'freier querschnitt',
      'geräusch',
      'diffusor',
    ],
    component: AirDiffuserCalculator,
  },
  {
    id: 'humidificationCalc',
    title: 'Befeuchtungs- & Entfeuchtungsleistung',
    subtitle: 'Wasser- und Dampfmenge von Ist- auf Soll-Luft',
    icon: 'water_drop',
    category: 'lueftung',
    keywords: [
      'befeuchtung',
      'entfeuchtung',
      'luftfeuchte',
      'dampf',
      'absolute feuchte',
      'wassermenge',
      'rlt',
      'befeuchter',
      'trockner',
      'kg/h',
    ],
    component: HumidificationCalcCalculator,
  },
  {
    id: 'din1946Flow',
    title: 'DIN 1946-6 Wohnungs-Lüftungsstufen',
    subtitle: 'Nennlüftung und Stufen aus der Nutzfläche',
    icon: 'home_work',
    category: 'lueftung',
    keywords: [
      'din 1946',
      'wohnungslüftung',
      'lüftungsstufen',
      'nennlüftung',
      'feuchteschutz',
      'intensivlüftung',
      'lüftungskonzept',
      'nutzfläche',
      'wohnung',
      'reduzierte lüftung',
    ],
    component: Din1946FlowCalculator,
  },
  {
    id: 'circulatorSizing',
    title: 'Umwälzpumpe auslegen',
    subtitle: 'Förderstrom, Förderhöhe und Regelungsart',
    icon: 'tune',
    category: 'pumpen',
    keywords: [
      'umwälzpumpe',
      'auslegung',
      'förderstrom',
      'förderhöhe',
      'regelungsart',
      'proportionaldruck',
      'konstantdruck',
      'heizungspumpe',
      'spreizung',
      'anlagenkennlinie',
    ],
    component: CirculatorSizingCalculator,
  },
  {
    id: 'npshCheck',
    title: 'NPSH & Kavitations-Check',
    subtitle: 'Vorhandener NPSH, Dampfdruck und Reserve',
    icon: 'warning',
    category: 'pumpen',
    keywords: [
      'npsh',
      'kavitation',
      'dampfdruck',
      'saugbetrieb',
      'zulaufdruck',
      'saugleitung',
      'vordruck',
      'pumpe',
      'kreiselpumpe',
    ],
    component: NpshCheckCalculator,
  },
  {
    id: 'pumpReplacement',
    title: 'Pumpenaustausch & Amortisation',
    subtitle: 'Stromersparnis, CO₂ und Amortisationszeit',
    icon: 'savings',
    category: 'pumpen',
    keywords: [
      'pumpentausch',
      'hocheffizienzpumpe',
      'amortisation',
      'stromersparnis',
      'umwälzpumpe',
      'lcc',
      'wirtschaftlichkeit',
      'lastprofil',
      'co2',
      'erp',
    ],
    component: PumpReplacementCalculator,
  },
  {
    id: 'pumpAffinity',
    title: 'Pumpen-Affinitätsgesetze',
    subtitle: 'Q, H und P bei geänderter Drehzahl oder Laufrad',
    icon: 'speed',
    category: 'pumpen',
    keywords: [
      'affinitätsgesetze',
      'drehzahl',
      'frequenz',
      'laufrad',
      'durchmesser',
      'pumpe',
      'förderstrom',
      'leistung',
      'kubisch',
      'frequenzumrichter',
    ],
    component: PumpAffinityCalculator,
  },
  {
    id: 'boosterPump',
    title: 'Druckerhöhungsanlage',
    subtitle: 'Benötigte Druckerhöhung für Trinkwasser',
    icon: 'apartment',
    category: 'pumpen',
    keywords: [
      'druckerhöhung',
      'dea',
      'druckerhöhungsanlage',
      'trinkwasser',
      'fließdruck',
      'zulaufdruck',
      'hochhaus',
      'geodätische höhe',
      'pumpe',
      'hauswasserwerk',
    ],
    component: BoosterPumpCalculator,
  },
  {
    id: 'pumpGlycolCorrection',
    title: 'Glykol- & Viskositäts-Korrektur',
    subtitle: 'Pumpenwerte bei Glykol-Gemischen',
    icon: 'science',
    category: 'pumpen',
    keywords: [
      'glykol',
      'viskosität',
      'dichte',
      'korrektur',
      'frostschutz',
      'pumpe',
      'sole',
      'leistungsaufnahme',
      'förderhöhe',
      'kälte',
    ],
    component: PumpGlycolCorrectionCalculator,
  },
  {
    id: 'dualPump',
    title: 'Doppelpumpe parallel & Reihe',
    subtitle: 'Betriebspunkte bei Parallel- und Reihenschaltung',
    icon: 'call_split',
    category: 'pumpen',
    keywords: [
      'doppelpumpe',
      'parallelbetrieb',
      'reihenschaltung',
      'kennlinie',
      'betriebspunkt',
      'pumpe',
      'zwillingspumpe',
      'redundanz',
      'anlagenkennlinie',
    ],
    component: DualPumpCalculator,
  },
  {
    id: 'pumpTypeDecoder',
    title: 'Umwälzpumpen-Typenschlüssel',
    subtitle: 'Typenbezeichnung entschlüsseln',
    icon: 'qr_code',
    category: 'pumpen',
    keywords: [
      'typenschlüssel',
      'umwälzpumpe',
      'grundfos',
      'nennweite',
      'gewinde',
      'baulänge',
      'typenschild',
      'dn',
      'pumpentyp',
      'bezeichnung',
    ],
    component: PumpTypeDecoderCalculator,
  },
  {
    id: 'lambdaSchemes',
    title: 'Lambda Wärmepumpen & Copar-Speicher',
    subtitle: '19 Original-Schemen: 14x Lambda EU10–20L & 5x Copar Hydraulik',
    icon: 'schema',
    category: 'schemen',
    keywords: [
      'lambda',
      'copar',
      'wärmepumpe',
      'prinzipschema',
      'hydraulikschema',
      'speicher',
      'tubra',
      'solarthermie',
      'fließbild',
      '112_000',
      '111_000',
      '122_000',
      'kaskade',
      'boiler',
      'puffer',
      'fws',
      'hygiene',
      'ahc',
      'klemmen',
    ],
    component: LambdaSchemesCalculator,
  },
  {
    id: 'fuehlerFroeling',
    title: 'Fröling',
    subtitle: 'Lambdatronic 3200 & 5000 – Kesselfühler, Puffer & Raumgeräte',
    icon: 'sensors',
    category: 'fuehler',
    keywords: [
      'fröling',
      'froeling',
      'lambdatronic',
      '3200',
      '5000',
      'fra',
      'kesselfühler',
      'pufferfühler',
      'temperaturfühler',
      'fühler',
      'klemme',
      'widerstand',
      'ohm',
      'pt1000',
      'sensor',
    ],
    component: FuehlerFroelingCalculator,
  },
  {
    id: 'fuehlerBroetje',
    title: 'Brötje',
    subtitle: 'ISR-Plus, WGB EVO & BLW NEO – QAC 34, NTC & PT1000',
    icon: 'sensors',
    category: 'fuehler',
    keywords: [
      'brötje',
      'broetje',
      'isr-plus',
      'wgb',
      'evo',
      'blw neo',
      'qac34',
      'qac 34',
      'ntc',
      'pt1000',
      'temperaturfühler',
      'fühler',
      'klemme',
      'widerstand',
      'ohm',
      'sensor',
    ],
    component: FuehlerBroetjeCalculator,
  },
  {
    id: 'fuehlerLambda',
    title: 'Lambda',
    subtitle: 'EU-08L & EU-L – Klemmen X1–X37, PT1000 & Steuerung',
    icon: 'sensors',
    category: 'fuehler',
    keywords: [
      'lambda',
      'eu-08l',
      'eu-l',
      'x37',
      'pt1000',
      'zentraleinheit',
      'wärmepumpe',
      'temperaturfühler',
      'fühler',
      'klemme',
      'widerstand',
      'ohm',
      'sensor',
    ],
    component: FuehlerLambdaCalculator,
  },
  {
    id: 'fuehlerBosch',
    title: 'Bosch',
    subtitle: 'Junkers & Buderus (CW 400, CS 7000i) – NTC 10k, NTC 12k & Zubehör',
    icon: 'sensors',
    category: 'fuehler',
    keywords: [
      'bosch',
      'junkers',
      'buderus',
      'cw400',
      'cs7000i',
      'ntc 10k',
      'ntc 12k',
      'tw1',
      'temperaturfühler',
      'fühler',
      'klemme',
      'widerstand',
      'ohm',
      'sensor',
    ],
    component: FuehlerBoschCalculator,
  },
  {
    id: 'fuehlerSuche',
    title: 'Fühlersuche (Gesamt)',
    subtitle: 'Fröling, Brötje, Lambda & Bosch nach Klemme, Regler & Fühler durchsuchen',
    icon: 'manage_search',
    category: 'fuehler',
    keywords: [
      'fühler',
      'temperaturfühler',
      'suche',
      'hersteller',
      'klemme',
      'regler',
      'fröling',
      'froeling',
      'brötje',
      'broetje',
      'lambda',
      'bosch',
      'sensor',
      'widerstand',
      'ohm',
    ],
    component: FuehlerSearchCalculator,
  },
  {
    id: 'fehlercodeFroeling',
    title: 'Fröling',
    subtitle: 'Lambdatronic 3200: Störmeldungen nach Fehler-ID',
    icon: 'error',
    category: 'fehlercode',
    keywords: [
      'fröling',
      'froeling',
      'lambdatronic',
      'pe1',
      'pellet',
      'scheitholz',
      'hackgut',
      't4e',
      's4 turbo',
      'fehlercode',
      'störung',
      'störungscode',
      'fehler',
      'alarm',
      'reset',
    ],
    component: FehlercodeFroelingCalculator,
  },
  {
    id: 'fehlercodeBroetje',
    title: 'Brötje',
    subtitle: 'WGB, BLW Eco und ISR-Plus: Codes mit Abhilfe',
    icon: 'error',
    category: 'fehlercode',
    keywords: [
      'brötje',
      'broetje',
      'wgb',
      'blw eco',
      'isr-plus',
      'gas-brennwert',
      'wärmepumpe',
      'sperrung',
      'verriegelung',
      'fehlercode',
      'störung',
      'störungscode',
      'fehler',
      'alarm',
      'reset',
    ],
    component: FehlercodeBroetjeCalculator,
  },
  {
    id: 'fehlercodeLambda',
    title: 'Lambda',
    subtitle: 'EU08L bis EU35L: Fehlernummern mit Offset-Zerlegung',
    icon: 'error',
    category: 'fehlercode',
    keywords: [
      'lambda',
      'eu-l',
      'eu08l',
      'eu35l',
      'eureka',
      'wärmepumpe',
      'fehlernummer',
      'offset',
      'fehlercode',
      'störung',
      'störungscode',
      'fehler',
      'alarm',
      'reset',
    ],
    component: FehlercodeLambdaCalculator,
  },
  {
    id: 'fehlercodeBosch',
    title: 'Bosch',
    subtitle: 'EMS plus und Compress 5800i/6800i: Codes mit Prüfschritten',
    icon: 'error',
    category: 'fehlercode',
    keywords: [
      'bosch',
      'junkers',
      'buderus',
      'ems',
      'condens',
      'compress',
      'zusatzcode',
      '6a 227',
      'ea 227',
      'fehlercode',
      'störung',
      'störungscode',
      'fehler',
      'alarm',
      'reset',
    ],
    component: FehlercodeBoschCalculator,
  },
  {
    id: 'fehlercodeBuderus',
    title: 'Buderus',
    subtitle: 'EMS plus und Logatherm WLW176i: Codes mit Prüfschritten',
    icon: 'error',
    category: 'fehlercode',
    keywords: [
      'buderus',
      'logamax',
      'logano',
      'logamatic',
      'logatherm',
      'wlw176i',
      'ems',
      'zusatzcode',
      '6a 227',
      'fehlercode',
      'störung',
      'störungscode',
      'fehler',
      'alarm',
      'reset',
    ],
    component: FehlercodeBuderusCalculator,
  },
  {
    id: 'fehlercodeViessmann',
    title: 'Viessmann',
    subtitle: 'Vitodens, Vitocal und Vitotronic: Störungscodes mit Maßnahme',
    icon: 'error',
    category: 'fehlercode',
    keywords: [
      'viessmann',
      'vitodens',
      'vitotronic',
      'b3ha',
      'wb2b',
      'vitocal',
      'wärmepumpe',
      'one base',
      'wo1c',
      'vitotronic 200-h',
      'gas-brennwert',
      'feuerungsautomat',
      'entriegelung',
      'fehlercode',
      'störung',
      'störungscode',
      'fehler',
      'alarm',
      'reset',
    ],
    component: FehlercodeViessmannCalculator,
  },
  {
    id: 'fehlercodeVaillant',
    title: 'Vaillant',
    subtitle: 'ecoTEC, aroTHERM plus und Systemregler: Codes mit Abhilfe',
    icon: 'error',
    category: 'fehlercode',
    keywords: [
      'vaillant',
      'ecotec',
      'ecotec plus',
      'ecotec exclusive',
      'arotherm',
      'wärmepumpe',
      'multimatic',
      'vrc 700',
      'sensocomfort',
      'vrc 720',
      'systemregler',
      'f.28',
      'statuscode',
      'notbetrieb',
      'gas-brennwert',
      'fehlercode',
      'störung',
      'störungscode',
      'fehler',
      'alarm',
      'reset',
    ],
    component: FehlercodeVaillantCalculator,
  },
  {
    id: 'fehlercodeDaikin',
    title: 'Daikin',
    subtitle: 'Wandgerät FTK-B/FTX-B: Codes mit möglichen Ursachen',
    icon: 'error',
    category: 'fehlercode',
    keywords: [
      'daikin',
      'klima',
      'klimaanlage',
      'split',
      'inverter',
      'ftk',
      'ftx',
      'ftxm',
      'rxm',
      'u4',
      'a5',
      'luft-luft',
      'fehlercode',
      'störung',
      'störungscode',
      'fehler',
      'alarm',
      'reset',
    ],
    component: FehlercodeDaikinCalculator,
  },
  {
    id: 'fehlercodeMitsubishi',
    title: 'Mitsubishi Electric',
    subtitle: 'PUZ-ZM und PUZ-M: Codes, Blinkcodes und Maßnahmen',
    icon: 'error',
    category: 'fehlercode',
    keywords: [
      'mitsubishi',
      'mitsubishi electric',
      'klima',
      'klimaanlage',
      'split',
      'puz',
      'puz-zm',
      'mr slim',
      'msz',
      'blinkcode',
      'betriebsanzeige',
      'luft-luft',
      'fehlercode',
      'störung',
      'störungscode',
      'fehler',
      'alarm',
      'reset',
    ],
    component: FehlercodeMitsubishiCalculator,
  },
  {
    id: 'fehlercodeSuche',
    title: 'Fehlercodes (Gesamt)',
    subtitle: 'Alle Hersteller nach Code oder Stichwort',
    icon: 'manage_search',
    category: 'fehlercode',
    keywords: [
      'suche',
      'hersteller',
      'fröling',
      'brötje',
      'lambda',
      'bosch',
      'buderus',
      'viessmann',
      'vaillant',
      'daikin',
      'mitsubishi',
      'klima',
      'störmeldung',
      'fehlercode',
      'störung',
      'störungscode',
      'fehler',
      'alarm',
      'reset',
    ],
    component: FehlercodeSearchCalculator,
  },
];

export function getCategory(id: CategoryId): CategoryDefinition {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];
}

/** `true`, wenn der Rechner selbst oder seine Kategorie als BETA markiert ist. */
export function isBetaModule(module: ModuleDefinition): boolean {
  return module.beta === true || getCategory(module.category).beta === true;
}

/** Rechner, die jetzt sichtbar sein dürfen. BETA nur nach Freischaltung. */
export function getVisibleModules(betaUnlocked: boolean): readonly ModuleDefinition[] {
  return betaUnlocked ? MODULES : MODULES.filter((m) => !isBetaModule(m));
}

/**
 * Nur Kategorien mit mindestens einem sichtbaren Modul, in der Reihenfolge von CATEGORIES.
 * Ohne Freischaltung (Standard) fehlen BETA-Kategorien und Kategorien, die nur BETA-Rechner enthalten.
 */
export function getUsedCategories(betaUnlocked = false): CategoryDefinition[] {
  const visible = getVisibleModules(betaUnlocked);
  return CATEGORIES.filter((c) => visible.some((m) => m.category === c.id));
}
