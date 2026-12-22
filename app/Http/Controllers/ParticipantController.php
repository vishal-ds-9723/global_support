<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class ParticipantController extends Controller
{
    public function index(Request $request)
    {
        $query = \App\Models\Participant::with('company');

        if ($request->has('participant_type') && $request->participant_type !== 'All') {
            $query->where('participant_type', $request->participant_type);
        }

        if ($request->has('company_id') && $request->company_id !== 'All') {
            $query->where('company_id', $request->company_id);
        }

        if ($request->has('search') && $request->search !== '') {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('full_name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('contact', 'like', "%{$search}%");
            });
        }

        if ($request->has('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->has('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        $sort = $request->input('sort', 'newest');
        switch ($sort) {
            case 'a-z':
                $query->orderBy('full_name', 'asc');
                break;
            case 'z-a':
                $query->orderBy('full_name', 'desc');
                break;
            case 'oldest':
                $query->orderBy('created_at', 'asc');
                break;
            case '1-9':
                $query->orderBy('id', 'asc');
                break;
            case '9-1':
                $query->orderBy('id', 'desc');
                break;
            case 'newest':
            default:
                $query->orderBy('created_at', 'desc');
                break;
        }

        $perPage = $request->input('per_page', 10);
        $participants = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $participants
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'participant_type' => 'required|in:Company,Individual',
            'full_name' => 'required|string|min:2|max:150',
            'company_name' => 'nullable|string|max:250',
            'designation' => 'nullable|string|max:150',
            'address' => 'required|string|max:500',
            'contact' => 'required|regex:/^[6-9][0-9]{9}$/',
            'email' => 'required|email|max:150',
        ]);

        if ($validated['participant_type'] === 'Company' && !empty($validated['company_name'])) {
            $company = \App\Models\Company::firstOrCreate(['name' => $validated['company_name']]);
            $validated['company_id'] = $company->id;
        } else {
            $validated['company_id'] = null;
            $validated['designation'] = null;
        }

        unset($validated['company_name']);

        $participant = \App\Models\Participant::create($validated);

        dispatch(function () use ($participant) {
            try {
                \Illuminate\Support\Facades\Mail::to($participant->email)->send(new \App\Mail\RegistrationSuccessful($participant));
            } catch (\Exception $e) {
                \Illuminate\Support\Facades\Log::error('Failed to send registration email: ' . $e->getMessage());
            }
        })->afterResponse();

        return response()->json([
            'success' => true,
            'message' => 'Participant registered successfully.',
            'data' => $participant
        ], 201);
    }

    public function show($id)
    {
        $participant = \App\Models\Participant::with('company')->findOrFail($id);
        return response()->json(['success' => true, 'data' => $participant]);
    }

    public function update(Request $request, $id)
    {
        $participant = \App\Models\Participant::findOrFail($id);
        
        $validated = $request->validate([
            'participant_type' => 'required|in:Company,Individual',
            'full_name' => 'required|string|min:2|max:150',
            'company_name' => 'nullable|string|max:250',
            'designation' => 'nullable|string|max:150',
            'address' => 'required|string|max:500',
            'contact' => 'required|regex:/^[6-9][0-9]{9}$/',
            'email' => 'required|email|max:150',
        ]);

        if ($validated['participant_type'] === 'Company' && !empty($validated['company_name'])) {
            $company = \App\Models\Company::firstOrCreate(['name' => $validated['company_name']]);
            $validated['company_id'] = $company->id;
        } else {
            $validated['company_id'] = null;
            $validated['designation'] = null;
        }
        
        unset($validated['company_name']);

        $participant->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Participant updated successfully.',
            'data' => $participant
        ]);
    }

    public function destroy($id)
    {
        $participant = \App\Models\Participant::findOrFail($id);
        $participant->delete();
        
        return response()->json([
            'success' => true,
            'message' => 'Participant deleted successfully.'
        ]);
    }
}
