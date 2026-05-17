import React from 'react';
import { User, Calendar, MapPin, AlertTriangle, Stethoscope, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Patient } from '@/types';
import { useApp } from '@/context/AppContext';

interface PatientProfileModuleProps {
  patient: Patient;
}

export default function PatientProfileModule({ patient }: PatientProfileModuleProps) {
  const { state } = useApp();
  const userRole = state.currentUser?.roleCode;

  // Calculate days since admission
  const admitDate = new Date(patient.admitDate);
  const today = new Date();
  const daysSinceAdmit = Math.floor((today.getTime() - admitDate.getTime()) / (1000 * 60 * 60 * 24));

  // Status color mapping
  const statusColors = {
    'Stable': 'bg-green-500/10 text-green-500 border-green-500/20',
    'Critical': 'bg-red-500/10 text-red-500 border-red-500/20',
    'At Risk': 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
    'Recovering': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  };

  return (
    <Card className="bg-white/5 border-white/10">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="text-white">Patient Profile</span>
          <Badge className={`${statusColors[patient.status]} border`}>
            {patient.status}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Demographics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-gray-400 mb-1">Patient ID</p>
            <p className="text-sm font-medium text-white">{patient.id}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-1">Age / Gender</p>
            <p className="text-sm font-medium text-white">{patient.age} / {patient.gender}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-1">Bed</p>
            <p className="text-sm font-medium text-white flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {patient.bed}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-1">Unit / Ward</p>
            <p className="text-sm font-medium text-white">{patient.unit} / {patient.ward}</p>
          </div>
        </div>

        {/* Admission Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white/5 rounded-lg p-3 border border-white/10">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-4 h-4 text-purple-400" />
              <p className="text-xs text-gray-400">Admission</p>
            </div>
            <p className="text-sm font-medium text-white">{patient.admitDate}</p>
            <p className="text-xs text-gray-400 mt-1">Day {daysSinceAdmit} of stay</p>
          </div>
          <div className="bg-white/5 rounded-lg p-3 border border-white/10">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-4 h-4 text-blue-400" />
              <p className="text-xs text-gray-400">Diagnosis</p>
            </div>
            <p className="text-sm font-medium text-white">{patient.diagnosis}</p>
          </div>
        </div>

        {/* Care Team - Hide from patients or show limited info */}
        {userRole !== '00' ? (
          <div className="bg-white/5 rounded-lg p-3 border border-white/10">
            <div className="flex items-center gap-2 mb-3">
              <Stethoscope className="w-4 h-4 text-green-400" />
              <p className="text-xs text-gray-400">Care Team</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-gray-400 mb-1">Attending Physician</p>
                <p className="text-sm font-medium text-white">{patient.assignedPhysicianName}</p>
              </div>
              {patient.assignedNurse && (
                <div>
                  <p className="text-xs text-gray-400 mb-1">Primary Nurse</p>
                  <p className="text-sm font-medium text-white">{patient.assignedNurse}</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          // Patient view - limited info
          <div className="bg-white/5 rounded-lg p-3 border border-white/10">
            <div className="flex items-center gap-2 mb-3">
              <User className="w-4 h-4 text-green-400" />
              <p className="text-xs text-gray-400">Your Care Team</p>
            </div>
            <div className="space-y-2">
              <div>
                <p className="text-xs text-gray-400">Doctor</p>
                <p className="text-sm font-medium text-white">{patient.assignedPhysicianName}</p>
              </div>
              {patient.assignedNurse && (
                <div>
                  <p className="text-xs text-gray-400">Nurse</p>
                  <p className="text-sm font-medium text-white">{patient.assignedNurse}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Allergies - Prominent display */}
        {patient.allergies.length > 0 && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              <p className="text-xs font-semibold text-red-400">ALLERGIES</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {patient.allergies.map((allergy, index) => (
                <Badge key={index} className="bg-red-500/20 text-red-300 border-red-500/30">
                  {allergy}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Pharmacist view - Limited patient info */}
        {userRole === '04' && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
            <p className="text-xs text-amber-400">
              <strong>Pharmacist View:</strong> Limited patient information displayed. Full medical history not accessible.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
